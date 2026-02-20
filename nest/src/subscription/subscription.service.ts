import { Injectable } from '@nestjs/common';
import { NotificationService } from '../notification/notification.service';
import { add, endOfDay, startOfDay, sub } from 'date-fns';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SubscriptionRepository } from '../prisma/repo/subscription.repository';
import { Subscription } from './model/subscription';
import { UserSubscription } from './model/user-subscription';
import { TZDate } from '@date-fns/tz';
import { User } from '../user/model/user';
import { UserSubscriptionRepository } from '../prisma/repo/user-subscription.repository';
import { UnauthorizedException } from '@nestjs/common/exceptions/unauthorized.exception';
import { SubscriptionPristineNotification } from '../notification/notification-types/subscription-pristine-notification';
import { SubscriptionDateExpiredNotification } from '../notification/notification-types/subscription-date-expired-notification';

@Injectable()
export class SubscriptionService {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly repo: SubscriptionRepository,
    private readonly userSubsRepo: UserSubscriptionRepository,
  ) {}

  async getSubscriptions(): Promise<Subscription[]> {
    return this.repo.findMany();
  }

  async buyUserSubscription(id: Subscription['id'], userId: User['id']): Promise<UserSubscription> {
    const subscription = await this.repo.findUnique(id);
    return this.userSubsRepo.create({
      expired: add(endOfDay(new TZDate().withTimeZone('Europe/Moscow')), { days: subscription.expiredDays }),
      subscription: { connect: { id } },
      user: { connect: { id: userId } },
    });
  }

  async freezeUserSubscription(id: UserSubscription['id'], userId: User['id']): Promise<void> {
    const userSubscription = await this.userSubsRepo.findUnique(id);
    if (userSubscription.userId !== userId) throw new UnauthorizedException();
    await this.userSubsRepo.update(id, {
      frozenStart: startOfDay(new TZDate().withTimeZone('Europe/Moscow')),
      frozenEnd: endOfDay(add(new TZDate().withTimeZone('Europe/Moscow'), { weeks: 1 })),
      expired: add(userSubscription.expired, { weeks: 1 }),
    });
  }

  // @Cron('*/30 * * * * *')
  @Cron(CronExpression.EVERY_5_SECONDS)
  async handleCron() {
    const userSubscriptions = await this.userSubsRepo.findMany({
      OR: [{ expiredNotified: false }, { expiredNotified: null }],
      AND: [{ expired: { gte: new Date() } }, { expired: { lte: add(new Date(), { weeks: 1 }) } }],
    });

    userSubscriptions.forEach(subscription => {
      this.userSubsRepo.update(subscription.id, { expiredNotified: true });
      this.notificationService.push(new SubscriptionDateExpiredNotification(subscription));
    });

    const pristineSubscriptions = await this.userSubsRepo.findMany({
      OR: [{ pristineNotified: false }, { pristineNotified: null }],
      created: { lte: sub(new Date(), { minutes: 10 }) },
      events: { none: {} },
      expired: { gte: new Date() },
    });

    pristineSubscriptions.forEach(subscription => {
      this.userSubsRepo.update(subscription.id, { pristineNotified: true });
      this.notificationService.push(new SubscriptionPristineNotification(subscription.userId));
    });
  }
}
