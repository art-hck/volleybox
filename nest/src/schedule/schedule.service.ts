import { ConflictException, ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';
import { userSubscriptions } from '../subscription/mocks/user-subscriptions';
import { endOfDay, isAfter, isBefore, isFuture, startOfDay } from 'date-fns';
import { Event } from './models/event';
import { UserSubscription } from '../subscription/models/user-subscription';
import { eventTemplates } from './mocks/event-templates';
import { eventRepeatRules, partialEventInstanceRandom } from './schedule-fixtures.utils';
import { RRule } from 'rrule';
import { EventRepeatRule } from './models/event-repeat-rule';
import { eventInstances } from './mocks/event-instances';
import { EventTemplate } from './models/event-template';
import { EventInstance } from './models/event-instance';
import { User } from '../user/models/user';

@Injectable()
export class ScheduleService {
  constructor() {
    console.time(`Instances generation time`);
    Promise.all(eventRepeatRules.map(async rule => await this.createEventInstances(rule))).then(events => {
      eventInstances.push(...events.flat());
      console.timeEnd(`Instances generation time`);
      console.log('Instances generation count:', eventInstances.length);
    });
  }

  async createEventInstances({ templateId, rule }: EventRepeatRule): Promise<EventInstance[]> {
    const template = await this.getEventTemplateById(templateId);
    const rrule = new RRule(rule).all();
    return rrule.map((date, index) => ({
      id: Math.random().toString(16).slice(2),
      templateId: template.id,
      // @ts-expect-error until we have random values
      members: [],
      date,
      index,
      ...partialEventInstanceRandom(template, date),
    }));
  }

  async getSchedule(dateFrom: Date, dateTo: Date, userId?: User['id']): Promise<Event[]> {
    const events = await Promise.all(
      eventInstances
        .filter(({ date }) => isAfter(date, startOfDay(dateFrom)) && isBefore(date, endOfDay(dateTo)))
        .map(async eventInstance => await this.getEventByInstance(eventInstance)),
    );

    return events.filter(event => {
      const isInTeam = !event.team?.id || (userId && event.team.members.includes(userId));
      const isInAllowed = !event.allowed || (userId && event.allowed.includes(userId));
      return isInTeam && isInAllowed;
    });
  }

  async getEventByInstance(instance: EventInstance): Promise<Event> {
    return { ...(await this.getEventTemplateById(instance.templateId)), ...instance };
  }

  async getEventTemplateById(id: string): Promise<EventTemplate> {
    const eventTemplate = eventTemplates.find(base => base.id === id);
    if (!eventTemplate) throw new NotFoundException(`Event with id ${id} not found`);
    return eventTemplate;
  }

  async getEventInstanceById(id: string): Promise<EventInstance> {
    const eventInstance = eventInstances.find(e => e.id === id);
    if (!eventInstance) throw new NotFoundException(`EventInstance with id ${id} not found`);
    return eventInstance;
  }

  async getUserSubscriptionsForEvent(event: Event, userId: string): Promise<UserSubscription[]> {
    // await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * (500 - 100 + 1)) + 100));
    return userSubscriptions.filter(s => s.userId === userId && s.eventTypeIds.includes(event.type.id) && isFuture(s.expired));
  }

  async signIn(id: string, user: User) {
    const event = await this.getEventByInstance(await this.getEventInstanceById(id));
    const subscriptions = await this.getUserSubscriptionsForEvent(event, user.id);
    const subscription: UserSubscription | undefined = subscriptions.sort((a, b) => (isAfter(a.expired, b.expired) ? 1 : -1)).at(0);
    const eventIdIndex = subscription?.eventIds.indexOf(event.id) ?? -1;
    const memberIndex = event.members.indexOf(user.id);
    if ((user.level?.weight ?? 90) < event.level.weight) throw new ForbiddenException('Low skill');
    if (eventIdIndex !== -1 || memberIndex !== -1) throw new ConflictException('Already signed');
    if (!subscription || subscription.amount <= subscription.eventIds.length) throw new HttpException('Payment required', 402);
    subscription.eventIds.push(event.id);
    event.members.push(user.id);
  }

  async signOut(id: string, userId: string) {
    const event = await this.getEventByInstance(await this.getEventInstanceById(id));
    const subscriptions = await this.getUserSubscriptionsForEvent(event, userId);
    const subscription = subscriptions.find(s => s.eventIds.includes(event.id));
    const eventIdIndex = subscription?.eventIds.indexOf(event.id) ?? -1;
    const memberIndex = event.members.indexOf(userId);

    if (eventIdIndex !== -1) subscription?.eventIds.splice(eventIdIndex, 1);
    if (memberIndex !== -1) event.members.splice(event.members.indexOf(userId), 1);
  }
}
