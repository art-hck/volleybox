import { Injectable } from '@nestjs/common';
import { User } from './model/user';
import { NotificationService } from '../notification/notification.service';
import { UserRepository } from '../prisma/repo/user.repository';
import { UserSubscription } from '../subscription/model/user-subscription';
import { SubscriptionRepository } from '../prisma/repo/subscription.repository';
import { ScheduleRepository } from '../prisma/repo/schedule.repository';

@Injectable()
export class UserService {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly repo: UserRepository,
    private readonly scheduleRepo: ScheduleRepository,
    private readonly subscriptionRepo: SubscriptionRepository,
  ) {}

  async findById(id: string) {
    return this.repo.findUnique({ id });
  }

  async findByPhone(phone: string) {
    return this.repo.findUnique({ phone });
  }

  async findCoaches(): Promise<User[]> {
    return this.repo.findMany({ roles: { has: 'coach' } });
  }

  async findUserSubscriptions(userId: User['id']): Promise<UserSubscription[]> {
    return this.subscriptionRepo.findManyUserSubscription({ userId });
  }

  async create(phone: string) {
    const user = await this.repo.create({ phone });
    this.notificationService.pushWelcome(user.id);
    return user;
  }

  async update(payload: Partial<User> & Pick<User, 'id'>): Promise<User> {
    const { id, skill, ...data } = payload;

    return this.repo.update(id, {
      ...(skill ? { skill: { connect: { alias: skill.alias } } } : {}),
      ...data,
    });
  }
}
