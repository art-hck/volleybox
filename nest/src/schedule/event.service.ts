import { HttpException, Injectable } from '@nestjs/common';
import { endOfDay, isFuture, startOfDay, sub } from 'date-fns';
import { Event } from './model/event';
import { UserSubscription } from '../subscription/model/user-subscription';
import { User } from '../user/model/user';
import { NotificationGateway } from '../notification/notification.gateway';
import { EventRepository } from '../prisma/repo/event.repository';
import { Prisma } from '.prisma/client';
import { UserRepository } from '../prisma/repo/user.repository';
import { EventForbiddenException } from './model/event-forbidden-exception';
import { EventPatch, InstanceFields, TemplateFields } from './model/event-patch';
import { NotificationService } from '../notification/notification.service';
import { CancelEventNotification } from '../notification/notification-types/cancel-event-notification';
import { EventCancelRequest } from './request/event-cancel.request';
import { EventCoachSubstitutionRequest } from './request/event-coach-substitution.request';
import { CoachSubstitutionNotification } from '../notification/notification-types/coach-substitution-notification';
import { UserSubscriptionRepository } from '../prisma/repo/user-subscription.repository';
import { Options, RRule } from 'rrule';
import { EventTemplate } from './model/event-template';
import { plainToInstance } from 'class-transformer';
import { EventInstance } from './model/event-instance';

@Injectable()
export class EventService {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly notificationGateway: NotificationGateway,
    private readonly repo: EventRepository,
    private readonly userSubscriptionRepo: UserSubscriptionRepository,
    private readonly userRepo: UserRepository,
  ) {}

  async getSchedule(dateFrom: Date, dateTo: Date): Promise<Event[]> {
    return this.repo.findMany({ date: { gte: startOfDay(dateFrom), lte: endOfDay(dateTo) } });
  }

  async createSchedule(templateDraft: Omit<EventTemplate, 'id'>, repeatOptions: Partial<Options>) {
    const template = await this.repo.createEventTemplate(templateDraft);
    const instanceDrafts = new RRule(repeatOptions).all().map((date, index) => ({ templateId: template.id, date, index }));
    await this.repo.createManyEventInstance(instanceDrafts);
  }

  async getEvent(id: Event['id']): Promise<Event> {
    return this.repo.findUnique(id);
  }

  async getEventMembers(id: Event['id']): Promise<User[]> {
    return this.userRepo.findMany({ eventInstanceMembers: { some: { id } } });
  }

  async getEventUserSubscription(event: Event, userId: User['id'], signedForEvent?: boolean): Promise<UserSubscription | null> {
    const where: Prisma.UserSubscriptionWhereInput = {
      userId, // Ищем абонемент пользователя
      subscription: { eventTypes: { some: { id: event.typeId } } }, // Подходящий по типу тренировки
      expired: { gte: new Date() }, // Не просроченный
      OR: [{ frozenStart: null }, { frozenStart: { gte: new Date() } }, { frozenEnd: { lte: new Date() } }], // Не замороженный
    };
    if (signedForEvent) where['events'] = { some: { id: event.id } };
    const subscriptions = await this.userSubscriptionRepo.findMany(where, { expired: 'asc' });
    return subscriptions.find(s => s.subscription.amount > s.eventIds.length || s.eventIds.includes(event.id)) ?? null; // Количество доступных занятий > 0
  }

  async signIn(id: Event['id'], userId: User['id']) {
    const user = await this.userRepo.findUnique({ id: userId });
    const event = await this.repo.findUnique(id);
    const skill = await this.repo.findSkill(event.templateId);
    const subscription = await this.getEventUserSubscription(event, user.id);
    const team = await this.repo.findTeam(event.templateId);
    const notInTeam = team && !team?.members.includes(user.id);

    if (notInTeam && isFuture(sub(event.date, { days: 1 }))) throw new EventForbiddenException('Team', { date: event.date });
    if (event.allowed?.length && !event.allowed.includes(user.id)) throw new EventForbiddenException('Private', undefined);
    if ((user.skill?.weight ?? 90) < skill.weight) throw new EventForbiddenException('Skill', { skill });
    if (event.gender && event.gender !== user.gender) throw new EventForbiddenException('Gender', { gender: event.gender });
    // if (event.membersIds.includes(user.id)) throw new ConflictException('Already signed');
    if (!subscription) throw new HttpException('Payment required', 402);

    await this.userSubscriptionRepo.update(subscription.id, { events: { connect: { id: event.id } } });
    await this.repo.updateEventInstance({ members: { connect: { id: user.id } } }, { id: event.id });

    this.notificationGateway.broadcast(user.id, 'signToEvent', { user, event }); // Убрать зависимость (через прослойку сервиса)
  }

  async signOut(id: Event['id'], userId: User['id']) {
    const event = await this.repo.findUnique(id);
    const subscription = await this.getEventUserSubscription(event, userId, true);
    await this.repo.updateEventInstance({ members: { disconnect: { id: userId } } }, { id: event.id });
    if (subscription && isFuture(sub(event.date, { hours: 10 }))) {
      await this.userSubscriptionRepo.update(subscription.id, { events: { disconnect: { id: event.id } } });
    }
  }

  async patchEvent(id: Event['id'], payload: EventPatch) {
    const { warning, membersIds, ...instanceData }: InstanceFields = plainToInstance(EventInstance, payload, {
      excludeExtraneousValues: true,
      exposeUnsetFields: false,
    });

    const { allowed, managersIds, ...templateData }: TemplateFields = plainToInstance(EventTemplate, payload, {
      excludeExtraneousValues: true,
      exposeUnsetFields: false,
    });

    const warningOperation = warning ? { upsert: { create: warning, update: warning, where: { id: warning.id } } } : { delete: true };
    const instanceUpdateInput: Prisma.EventInstanceUpdateInput = {
      ...(warning !== undefined ? { warning: warningOperation } : {}),
      ...(membersIds ? { members: { set: membersIds.map(id => ({ id })) } } : {}),
      ...instanceData,
    };
    const templateUpdateInput: Prisma.EventTemplateUpdateInput = {
      ...(managersIds ? { managers: { set: managersIds.map(id => ({ id })) } } : {}),
      ...(allowed ? { allowed: { set: allowed.map(id => ({ id })) } } : {}),
      ...templateData,
    };
    const instance = await this.repo.updateEventInstance(instanceUpdateInput, { id });
    await this.repo.updateEventTemplate(templateUpdateInput, { id: instance.templateId });
  }

  async cancelEvent(id: Event['id'], { description, sendNotification, refund }: EventCancelRequest) {
    if (sendNotification) {
      const { membersIds } = await this.repo.findUnique(id);
      membersIds.forEach(userId => this.notificationService.push(new CancelEventNotification(userId, id, description)));
    }

    await this.patchEvent(id, { canceled: true, warning: { title: 'Тренировка отменена', description } });
    if (refund) await this.repo.updateEventInstance({ userSubscriptions: { set: [] } }, { id });
  }

  async restoreEvent(id: Event['id']) {
    await this.patchEvent(id, { canceled: false, warning: null, membersIds: [] });
    await this.repo.updateEventInstance({ userSubscriptions: { set: [] } }, { id });
  }

  async coachSubstitutionEvent(id: Event['id'], { substitutionId, sendNotification, description }: EventCoachSubstitutionRequest) {
    if (sendNotification) {
      const { membersIds } = await this.repo.findUnique(id);
      const substitution = await this.userRepo.findUnique({ id: substitutionId });
      membersIds.forEach(userId => this.notificationService.push(new CoachSubstitutionNotification(userId, id, substitution, description)));
    }

    await this.patchEvent(id, { substitutionId, warning: { title: 'Замена тренера', description } });
  }
}
