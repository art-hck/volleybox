import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { EventInstance } from '../../schedule/model/event-instance';
import { PrismaService } from '../prisma.service';
import { EventInstance as PrismaEventInstance, Prisma } from '.prisma/client';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';
import { EventTemplate } from '../../schedule/model/event-template';
import { Event } from '../../schedule/model/event';

const include: Prisma.EventInstanceInclude = { members: true, substitution: true, warning: true };

@Injectable()
export class ScheduleRepository {
  constructor(readonly db: PrismaService) {}

  async findUniqueEventTemplate(id: string): Promise<EventTemplate> {
    const result = await this.db.eventTemplate.findUnique({
      include: { type: true, skill: true, place: true, rate: true, allowed: true, managers: true, coach: true, team: { include: { members: true } } },
      where: { id },
    });
    if (!result) throw new NotFoundException(`Event with id ${id} not found`);

    return plainToInstance(EventTemplate, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }

  async findUniqueEventInstance<T extends typeof EventInstance>(id: string, instance: T): Promise<InstanceType<T>> {
    const result = await this.db.eventInstance.findUnique({ include, where: { id } });
    if (!result) throw new NotFoundException(`EventInstance with id ${id} not found`);

    return plainToInstance(instance, this.db.sanitizeNulls(result), { excludeExtraneousValues: true }) as InstanceType<T>;
  }

  async findManyEventInstance(
    where: Prisma.EventInstanceFindManyArgs['where'],
    orderBy?: Prisma.EventInstanceFindManyArgs['orderBy'],
  ): Promise<EventInstance[]> {
    const result = await this.db.eventInstance.findMany({ include, where, orderBy });
    return result.map(result => plainToInstance(EventInstance, this.db.sanitizeNulls(result), { excludeExtraneousValues: true }));
  }

  updateEventInstance(data: Prisma.EventInstanceUpdateInput, where: Prisma.EventInstanceWhereUniqueInput): Promise<PrismaEventInstance> {
    return this.db.eventInstance.update({ data, where });
  }

  findAllEventSkills(): Promise<Event['skill'][]> {
    return this.db.skill.findMany();
  }

  findAllEventPlaces(): Promise<Event['place'][]> {
    return this.db.eventPlace.findMany();
  }

  findAllEventTypes(): Promise<Event['type'][]> {
    return this.db.eventType.findMany();
  }
}
