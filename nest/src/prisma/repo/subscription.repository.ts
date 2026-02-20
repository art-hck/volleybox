import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '.prisma/client';
import { plainToInstance } from 'class-transformer';
import { Subscription } from '../../subscription/model/subscription';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';

@Injectable()
export class SubscriptionRepository {
  constructor(private readonly db: PrismaService) {}

  async findUnique(id?: Subscription['id']) {
    const result = await this.db.subscription.findUnique({ include: { eventTypes: true }, where: { id } });
    if (!result) throw new NotFoundException(`User with id ${id} not found`);
    return plainToInstance(Subscription, this.db.sanitizeNulls(result), { excludeExtraneousValues: true, exposeUnsetFields: false });
  }

  async findMany(where?: Prisma.SubscriptionWhereInput, orderBy?: Prisma.SubscriptionOrderByWithRelationInput) {
    const result = await this.db.subscription.findMany({ include: { eventTypes: true }, where, orderBy });
    return result
      .map(item => this.db.sanitizeNulls(item))
      .map(item => plainToInstance(Subscription, item, { excludeExtraneousValues: true, exposeUnsetFields: false }));
  }
}
