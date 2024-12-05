import { ConflictException, ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import { endOfDay, startOfDay } from 'date-fns';
import { Event } from './model/event';
import { UserSubscription } from '../subscription/model/user-subscription';
import { EventTemplate } from './model/event-template';
import { EventInstance } from './model/event-instance';
import { User } from '../user/model/user';
import { NotificationGateway } from '../notification/notification.gateway';
import { ScheduleRepository } from '../prisma/repo/schedule.repository';
import { SubscriptionRepository } from '../prisma/repo/subscription.repository';
import { Prisma } from '.prisma/client';
import { UserRepository } from '../prisma/repo/user.repository';

@Injectable()
export class ScheduleService {
  constructor(
    private readonly notificationGateway: NotificationGateway,
    private readonly repo: ScheduleRepository,
    private readonly subscriptionRepo: SubscriptionRepository,
    private readonly userRepo: UserRepository,
  ) {}

  async getSchedule(dateFrom: Date, dateTo: Date): Promise<Event[]> {
    const eventInstances = await this.repo.findManyEventInstance({ date: { gte: startOfDay(dateFrom), lte: endOfDay(dateTo) } });
    return Promise.all(eventInstances.map(async eventInstance => await this.getEventByInstance(eventInstance)));
  }

  async getUserEvents(userId: string): Promise<Event[]> {
    const eventInstances = await this.repo.findManyEventInstance({ members: { some: { id: userId } } }, { date: 'desc' });
    return Promise.all(eventInstances.map(async eventInstance => await this.getEventByInstance(eventInstance)));
  }

  async getEventByInstance(instance: EventInstance): Promise<Event> {
    return { ...(await this.getEventTemplateById(instance.templateId)), ...instance };
  }

  async getEventTemplateById(id: string): Promise<EventTemplate> {
    return this.repo.findUniqueEventTemplate(id);
  }

  async getEventInstanceById<T extends typeof EventInstance>(id: string, instance?: T): Promise<InstanceType<T>> {
    return (await this.repo.findUniqueEventInstance(id, instance ?? EventInstance)) as InstanceType<T>;
  }

  async getUserSubscriptionsForEvent(event: Event, userId: string, signedForEvent?: boolean): Promise<UserSubscription> {
    const where: Prisma.UserSubscriptionWhereInput = { userId, eventTypes: { some: { id: event.type.id } }, expired: { gte: new Date() } };
    if (signedForEvent) where['events'] = { some: { id: event.id } };
    return await this.subscriptionRepo.findFirstUserSubscription(where, { expired: 'asc' });
    // return userSubscriptions.filter(s => s.userId === userId && s.eventTypeIds.includes(event.type.id) && isFuture(s.expired));
  }

  async signIn(id: string, userId: User['id']) {
    const user = await this.userRepo.findUnique({ id: userId });
    // await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * (1500 - 100 + 1)) + 1100));
    const event = await this.getEventByInstance(await this.getEventInstanceById(id));
    const subscription = await this.getUserSubscriptionsForEvent(event, user.id);
    // const subscription: UserSubscription | undefined = subscriptions.sort((a, b) => (isAfter(a.expired, b.expired) ? 1 : -1)).at(0);
    const eventIdIndex = subscription?.eventIds.indexOf(event.id) ?? -1;
    const memberIndex = event.membersIds.indexOf(user.id);

    if ((user.skill?.weight ?? 90) < event.skill.weight) {
      throw new ForbiddenException('Low skill');
    }

    if (event.team && !event.team.members.includes(user.id)) {
      throw new ForbiddenException('Not in team');
    }

    if (event.allowed?.length && !event.allowed.some(id => id === user.id)) {
      throw new ForbiddenException('Not in allowed list');
    }

    if (eventIdIndex !== -1 || memberIndex !== -1) {
      throw new ConflictException('Already signed');
    }

    if (!subscription || subscription.amount <= subscription.eventIds.length) {
      throw new HttpException('Payment required', 402);
    }

    await Promise.all([
      this.subscriptionRepo.updateUserSubscription(subscription.id, { events: { connect: { id: event.id } } }),
      this.repo.updateEventInstance({ members: { connect: { id: user.id } } }, { id: event.id }),
    ]);

    this.notificationGateway.broadcast(user.id, 'signToEvent', { user, event });
  }

  async signOut(id: string, userId: string) {
    const event = await this.getEventByInstance(await this.getEventInstanceById(id));
    const subscription = await this.getUserSubscriptionsForEvent(event, userId, true);
    // const subscription = subscriptions.find(s => s.eventIds.includes(event.id));
    const eventIdIndex = subscription?.eventIds.indexOf(event.id) ?? -1;
    const memberIndex = event.membersIds.indexOf(userId);

    if (eventIdIndex !== -1) {
      // subscription?.eventIds.splice(eventIdIndex, 1);
      await this.subscriptionRepo.updateUserSubscription(subscription.id, { events: { disconnect: { id: event.id } } });
    }
    if (memberIndex !== -1) await this.repo.updateEventInstance({ members: { disconnect: { id: userId } } }, { id: event.id });
  }

  eventSkills(): Promise<Event['skill'][]> {
    return this.repo.findAllEventSkills();
  }

  eventPlaces(): Promise<Event['place'][]> {
    return this.repo.findAllEventPlaces();
  }

  eventTypes(): Promise<Event['type'][]> {
    return this.repo.findAllEventTypes();
  }
}
