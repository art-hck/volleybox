import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { EventInstance } from '../../schedule/model/event-instance';
import { PrismaService } from '../prisma.service';
import { EventInstance as PrismaEventInstance, EventTemplate as PrismaEventTemplate, Prisma } from '.prisma/client';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';
import { EventTemplate } from '../../schedule/model/event-template';
import { Skill } from '../../skill/model/skill';
import { Event } from '../../schedule/model/event';
import { Team } from '../../team/model/team';

const includeInstance: Prisma.EventInstanceInclude = { members: { select: { id: true } }, warning: true };
const includeTemplate: Prisma.EventTemplateInclude = {
  rate: true,
  allowed: { select: { id: true } },
  managers: { select: { id: true } },
  team: { include: { members: { select: { id: true } } } },
};

@Injectable()
export class EventRepository {
  constructor(readonly db: PrismaService) {}

  async findUnique(id: Event['id']): Promise<Event> {
    const result = await this.db.eventInstance.findUnique({ include: { ...includeInstance, template: { include: includeTemplate } }, where: { id } });
    if (!result) throw new NotFoundException(`Event with id ${id} not found`);
    const { template, ...instance } = this.db.sanitizeNulls(result);
    return {
      ...plainToInstance(EventTemplate, template, { excludeExtraneousValues: true }),
      ...plainToInstance(EventInstance, instance, { excludeExtraneousValues: true }),
    };
  }

  async findMany(where: Prisma.EventInstanceFindManyArgs['where'], orderBy?: Prisma.EventInstanceFindManyArgs['orderBy']): Promise<Event[]> {
    const result = await this.db.eventInstance.findMany({
      include: { ...includeInstance, template: { include: includeTemplate } },
      where,
      orderBy,
    });
    return this.db.sanitizeNulls(result).map(({ template, ...instance }) => ({
      ...plainToInstance(EventTemplate, template, { excludeExtraneousValues: true }),
      ...plainToInstance(EventInstance, instance, { excludeExtraneousValues: true }),
    }));
  }

  async findSkill(id: Event['id']): Promise<Skill> {
    const result = await this.db.skill.findFirst({ where: { eventTemplates: { some: { id } } } });
    if (!result) throw new NotFoundException(`Skill for Event with id ${id} not found`);
    return plainToInstance(Skill, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }

  async findTeam(id: Event['id']): Promise<Team | null> {
    const result = await this.db.team.findFirst({ include: { members: { select: { id: true } } }, where: { eventTemplates: { some: { id } } } });
    return result ? plainToInstance(Team, this.db.sanitizeNulls(result), { excludeExtraneousValues: true }) : null;
  }

  async createEventTemplate(draft: Omit<EventTemplate, 'id'>): Promise<PrismaEventTemplate> {
    const { allowed, rate, ...payload } = draft;
    const rateId = (await (rate ? this.db.eventRate.create({ data: rate }) : undefined))?.id;
    const data: Prisma.EventTemplateUncheckedCreateInput = {
      rateId,
      ...(allowed ? { allowed: { connect: allowed.map(id => ({ id })) } } : {}),
      ...payload,
    };
    return this.db.eventTemplate.create({ data });
  }

  async createManyEventInstance(data: Omit<EventInstance, 'id' | 'warning' | 'membersIds'>[]): Promise<void> {
    await this.db.eventInstance.createMany({ data });
  }

  async updateEventTemplate(data: Prisma.EventTemplateUpdateInput, where: Prisma.EventTemplateWhereUniqueInput): Promise<PrismaEventTemplate> {
    return this.db.eventTemplate.update({ data, where });
  }

  async updateEventInstance(data: Prisma.EventInstanceUpdateInput, where: Prisma.EventInstanceWhereUniqueInput): Promise<PrismaEventInstance> {
    return this.db.eventInstance.update({ data, where });
  }
}
