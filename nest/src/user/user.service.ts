import { Injectable } from '@nestjs/common';
import { User } from './model/user';
import { NotificationService } from '../notification/notification.service';
import { UserRepository } from '../prisma/repo/user.repository';
import { UserSubscription } from '../subscription/model/user-subscription';
import { WelcomeNotification } from '../notification/notification-types/welcome-notification';
import { UserSubscriptionRepository } from '../prisma/repo/user-subscription.repository';
import { Event } from '../schedule/model/event';
import { EventRepository } from '../prisma/repo/event.repository';
import { UserPatch } from './model/user-patch';

@Injectable()
export class UserService {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly repo: UserRepository,
    private readonly eventRepo: EventRepository,
    private readonly userSubscriptionRepo: UserSubscriptionRepository,
  ) {}

  async findById(id: User['id'], instance: typeof User = User): Promise<User> {
    return this.repo.findUnique({ id }, instance);
  }

  async findByPhone(phone: string, instance: typeof User = User): Promise<User> {
    return this.repo.findUnique({ phone }, instance);
  }

  async findCoaches(): Promise<User[]> {
    return this.repo.findMany({ roles: { has: 'coach' } });
  }

  async findUserSubscriptions(userId: User['id']): Promise<UserSubscription[]> {
    return this.userSubscriptionRepo.findMany({ userId });
  }

  async findUserEvents(userId: User['id']): Promise<Event[]> {
    return this.eventRepo.findMany({ members: { some: { id: userId } } }, { date: 'desc' });
  }

  async create(phone: string): Promise<User> {
    const user = await this.repo.create({ phone });
    await this.notificationService.push(new WelcomeNotification(user.id));
    return user;
  }

  async update(id: User['id'], { skill, ...payload }: UserPatch): Promise<void> {
    const data = {
      ...(skill ? { skill: { connect: { id: skill?.id } } } : {}),
      ...payload,
    };
    await this.repo.update(data, { id });
  }
}
