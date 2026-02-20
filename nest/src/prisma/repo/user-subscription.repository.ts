import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '.prisma/client';
import { plainToInstance } from 'class-transformer';
import { UserSubscription } from '../../subscription/model/user-subscription';

const include: Prisma.UserSubscriptionInclude = {
  events: true,
  subscription: { include: { eventTypes: { select: { id: true } } } },
};

@Injectable()
export class UserSubscriptionRepository {
  constructor(private readonly db: PrismaService) {}

  async findUnique(id: UserSubscription['id']): Promise<UserSubscription> {
    const result = await this.db.userSubscription.findUnique({ include, where: { id } });
    return plainToInstance(UserSubscription, this.db.sanitizeNulls(result), { excludeExtraneousValues: true, exposeUnsetFields: false });
  }

  async findMany(where: Prisma.UserSubscriptionWhereInput, orderBy?: Prisma.UserSubscriptionOrderByWithRelationInput): Promise<UserSubscription[]> {
    const result = await this.db.userSubscription.findMany({ include, where, orderBy });
    return result
      .map(item => this.db.sanitizeNulls(item))
      .map(item => plainToInstance(UserSubscription, item, { excludeExtraneousValues: true, exposeUnsetFields: false }));
  }

  async update(id: UserSubscription['id'], data: Prisma.UserSubscriptionUpdateInput): Promise<void> {
    await this.db.userSubscription.update({ include, data, where: { id } });
  }

  async create(data: Prisma.UserSubscriptionCreateInput): Promise<UserSubscription> {
    const result = await this.db.userSubscription.create({ include, data });
    return plainToInstance(UserSubscription, this.db.sanitizeNulls(result), { excludeExtraneousValues: true, exposeUnsetFields: false });
  }
}
