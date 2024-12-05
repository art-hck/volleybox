import { Injectable, OnModuleInit } from '@nestjs/common';
import { EventTemplate, PrismaClient } from '@prisma/client';
import { users } from './seed/users';
import { eventLevels } from './seed/event-levels';
import { eventTypes } from './seed/event-types';
import { eventPlaces } from './seed/event-places';
import { eventTemplates } from './seed/event-templates';
import { teams } from './seed/teams';
import { partialEventInstanceRandom } from './seed.utils';
import { RRule } from 'rrule';
import { subscriptions } from './seed/subscriptions';
import { userSubscriptions } from './seed/user-subscriptions';
import { notifications } from './seed/notifications';
import { eventRepeatRules } from './seed/event-repeat-rules';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  sanitizeNulls<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj, (_, value) => (value === null ? undefined : value)));
  }

  async seed() {
    console.time(`Total seed time`);
    // await this.user.deleteMany();
    // await this.team.deleteMany();
    // await this.eventType.deleteMany();
    // await this.eventPlace.deleteMany();
    // await this.skill.deleteMany();
    // await this.eventTemplate.deleteMany();
    // await this.eventInstance.deleteMany();
    // await this.subscription.deleteMany();
    // await this.userSubscription.deleteMany();
    // await this.notification.deleteMany();

    console.time(`Seed common time`);
    await this.seedSkills();
    await this.seedEventTypes();
    await this.seedEventPlaces();
    await this.seedSubscriptions();
    console.timeEnd(`Seed common time`);

    console.time(`seed users and teams time`);
    await this.seedUsers();
    await this.seedTeams();
    console.timeEnd(`Seed users and teams time`);

    console.time(`Seed events time`);
    await this.seedEventTemplates();
    await this.seedEventInstances();
    console.timeEnd(`Seed events time`);

    console.time(`Seed user subscriptions time`);
    await this.seedUserSubscriptions();
    await this.seedNotifications();
    console.timeEnd(`Seed user subscriptions time`);
    console.timeEnd(`Total seed time`);
  }

  async seedUsers() {
    await this.user.deleteMany();
    return this.$transaction(
      users.map(({ skill, ...user }) => this.user.create({ data: { ...(skill ? { skill: { connect: { alias: skill.alias } } } : {}), ...user } })),
    );
  }

  async seedTeams() {
    await this.team.deleteMany();
    return this.$transaction(
      teams.map(({ members, ...data }) => this.team.create({ data: { members: { connect: members.map(id => ({ id })) }, ...data } })),
    );
  }

  async seedEventTypes() {
    await this.eventType.deleteMany();
    return this.$transaction(eventTypes.map(data => this.eventType.create({ data })));
  }

  async seedEventPlaces() {
    await this.eventPlace.deleteMany();
    return this.$transaction(eventPlaces.map(data => this.eventPlace.create({ data })));
  }

  async seedSkills() {
    await this.skill.deleteMany();
    return this.$transaction(eventLevels.map(data => this.skill.create({ data })));
  }

  async seedEventTemplates() {
    await this.eventTemplate.deleteMany();
    return this.$transaction(
      eventTemplates.map(({ type, team, skill, rate, place, coach, allowed, managersIds, ...data }) =>
        this.eventTemplate.create({
          data: {
            rate: { create: rate },
            type: { connect: { id: type.id } },
            skill: { connect: { id: skill.id } },
            place: { connect: { id: place.id } },
            ...(team ? { team: { connect: { id: team.id } } } : {}),
            ...(coach ? { coach: { connect: { id: coach.id } } } : {}),
            ...(allowed ? { allowed: { connect: allowed.map(id => ({ id })) } } : {}),
            ...(managersIds ? { managersIds: { connect: managersIds.map(id => ({ id })) } } : {}),
            ...data,
          },
        }),
      ),
    );
  }

  async seedEventInstances() {
    await this.eventInstance.deleteMany();
    const eventInstances = await Promise.all(
      eventRepeatRules.map(async ({ templateId, rule }) => {
        const template: EventTemplate = await this.eventTemplate.findUniqueOrThrow({ where: { id: templateId } });
        const rrule = new RRule(rule).all();
        return rrule.map((date, index) => ({ templateId, date, index, ...partialEventInstanceRandom(template.limit, date, template.coachId) }));
      }),
    );

    return this.$transaction(
      eventInstances.flat().map(({ warning, membersIds, substitution, ...data }) =>
        this.eventInstance.create({
          data: {
            members: { connect: membersIds.map(id => ({ id })) },
            ...(warning ? { warning: { create: warning } } : {}),
            ...(substitution ? { substitutionId: substitution.id } : {}),
            ...data,
          },
        }),
      ),
    );
  }

  async seedSubscriptions() {
    await this.subscription.deleteMany();
    return this.$transaction(
      subscriptions.map(({ eventTypeIds, ...data }) =>
        this.subscription.create({ data: { eventTypes: { connect: eventTypeIds.map(id => ({ id })) }, ...data } }),
      ),
    );
  }

  async seedUserSubscriptions() {
    await this.userSubscription.deleteMany();
    return this.$transaction(
      userSubscriptions.map(({ eventTypeIds, eventIds, ...data }) =>
        this.userSubscription.create({
          data: {
            eventTypes: { connect: eventTypeIds.map(id => ({ id })) },
            events: { connect: eventIds.map(id => ({ id })) },
            ...data,
          },
        }),
      ),
    );
  }

  async seedNotifications() {
    await this.notification.deleteMany();
    return this.$transaction(notifications.map(data => this.notification.create({ data })));
  }
}
