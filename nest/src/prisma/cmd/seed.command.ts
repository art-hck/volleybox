import { Command, CommandRunner } from 'nest-commander';
import { PrismaService } from '../prisma.service';
import { users } from '../seed/users';
import { teams } from '../seed/teams';
import { eventTypes } from '../seed/event-types';
import { eventPlaces } from '../seed/event-places';
import { eventSkills } from '../seed/event-skills';
import { eventTemplates } from '../seed/event-templates';
import { eventRepeatRules } from '../seed/event-repeat-rules';
import { EventTemplate } from '@prisma/client';
import { RRule } from 'rrule';
import { partialEventInstanceRandom } from '../seed.utils';
import { subscriptions } from '../seed/subscriptions';
import { userSubscriptions } from '../seed/user-subscriptions';
import { notifications } from '../seed/notifications';

@Command({ name: 'seed', description: 'Заполнить тестовыми БД данными' })
export class SeedCommand extends CommandRunner {
  constructor(private readonly db: PrismaService) {
    super();
  }

  async run(): Promise<void> {
    await this.seed();
  }

  async seed() {
    console.time(`Total seed time`);
    await this.db.user.deleteMany();
    await this.db.team.deleteMany();
    await this.db.eventType.deleteMany();
    await this.db.eventPlace.deleteMany();
    await this.db.skill.deleteMany();
    await this.db.eventTemplate.deleteMany();
    await this.db.eventInstance.deleteMany();
    await this.db.subscription.deleteMany();
    await this.db.userSubscription.deleteMany();
    await this.db.notification.deleteMany();

    console.time(`Seed common time`);
    await this.seedSkills();
    await this.seedEventTypes();
    await this.seedEventPlaces();
    await this.seedSubscriptions();
    console.timeEnd(`Seed common time`);

    console.time(`Seed users and teams time`);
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

  async seedSkills() {
    await this.db.skill.deleteMany();
    await this.db.skill.createMany({ data: eventSkills });
  }

  async seedEventTypes() {
    await this.db.eventType.deleteMany();
    await this.db.eventType.createMany({ data: eventTypes });
  }

  async seedEventPlaces() {
    await this.db.eventPlace.deleteMany();
    await this.db.$transaction(
      eventPlaces
        .map(({ extra, coordinates, ...data }) => ({
          data: {
            ...(extra ? { extra: { create: extra } } : {}),
            ...(coordinates ? { coordinates: { create: coordinates } } : {}),
            ...data,
          },
        }))
        .map(data => this.db.eventPlace.create(data)),
    );
  }

  async seedSubscriptions() {
    await this.db.subscription.deleteMany();
    await this.db.$transaction(
      subscriptions.map(({ eventTypeIds, ...data }) =>
        this.db.subscription.create({ data: { eventTypes: { connect: eventTypeIds.map(id => ({ id })) }, ...data } }),
      ),
    );
  }

  async seedUsers() {
    await this.db.user.deleteMany();
    await this.db.$transaction(
      users.map(({ skill, ...user }) => this.db.user.create({ data: { ...(skill ? { skill: { connect: { alias: skill.alias } } } : {}), ...user } })),
    );
  }

  async seedTeams() {
    await this.db.team.deleteMany();
    await this.db.$transaction(
      teams.map(({ members, ...data }) => this.db.team.create({ data: { members: { connect: members.map(id => ({ id })) }, ...data } })),
    );
  }

  async seedEventTemplates() {
    await this.db.eventTemplate.deleteMany();
    const data = await Promise.all(
      eventTemplates.map(async ({ rate, allowed, ...template }) => ({
        rateId: (await (rate ? this.db.eventRate.create({ data: rate }) : undefined))?.id,
        ...(allowed ? { allowed: { connect: allowed.map(id => ({ id })) } } : {}),
        ...template,
      })),
    );
    await this.db.$transaction(data.map(data => this.db.eventTemplate.create({ data })));
  }

  async seedEventInstances() {
    await this.db.eventInstance.deleteMany();
    const eventInstances = await Promise.all(
      eventRepeatRules.map(async ({ templateId, rule }) => {
        const template: EventTemplate = await this.db.eventTemplate.findUniqueOrThrow({ where: { id: templateId } });
        const rrule = new RRule(rule).all();
        return rrule.map((date, index) => ({ templateId, date, index, ...partialEventInstanceRandom(template.limit, date, template.coachId) }));
      }),
    );

    await this.db.$transaction(
      eventInstances.flat().map(({ warning, membersIds, ...data }) =>
        this.db.eventInstance.create({
          data: {
            members: { connect: membersIds.map(id => ({ id })) },
            ...(warning ? { warning: { create: warning } } : {}),
            ...data,
          },
        }),
      ),
    );
  }

  async seedUserSubscriptions() {
    await this.db.userSubscription.deleteMany();
    await this.db.$transaction(
      userSubscriptions.map(({ subscription, eventIds, userId, ...data }) =>
        this.db.userSubscription.create({
          data: {
            subscription: { connect: { id: subscription.id } },
            user: { connect: { id: userId } },
            events: { connect: eventIds.map(id => ({ id })) },
            ...data,
          },
        }),
      ),
    );
  }

  async seedNotifications() {
    await this.db.notification.deleteMany();
    await this.db.notification.createMany({ data: notifications });
  }
}
