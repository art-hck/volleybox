import { Injectable, Logger } from '@nestjs/common';
import { NotificationService } from '../notification/notification.service';
import { add, endOfDay } from 'date-fns';
import { Cron } from '@nestjs/schedule';
import { SubscriptionRepository } from '../prisma/repo/subscription.repository';
import { Subscription } from './model/subscription';
import { UserSubscription } from './model/user-subscription';
import { TZDate } from '@date-fns/tz';
import { User } from '../user/model/user';

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger('Crron');

  constructor(
    private readonly notificationService: NotificationService,
    private readonly repo: SubscriptionRepository,
  ) {}

  getSubscrptions(): Promise<Subscription[]> {
    return this.repo.findMany();
  }

  async buyUserSubscription(subscriptionId: Subscription['id'], userId: User['id']): Promise<UserSubscription> {
    const subscription = await this.repo.findUnique(subscriptionId);
    return this.repo.createUserSubscription({
      expired: add(endOfDay(new TZDate().withTimeZone('Europe/Moscow')), { days: subscription.expiredDays }),
      eventTypes: { connect: subscription.eventTypeIds.map(id => ({ id })) },
      amount: subscription.amount,
      user: { connect: { id: userId } },
    });
  }

  @Cron('*/30 * * * * *')
  // @Cron(CronExpression.EVERY_30_SECONDS)
  async handleCron() {
    const userSubscriptions = await this.repo.findManyUserSubscription({
      OR: [{ expiredNotified: false }, { expiredNotified: null }],
      AND: [{ expired: { gte: new Date() } }, { expired: { lte: add(new Date(), { weeks: 1 }) } }],
    });
    userSubscriptions
      // .filter(s => !s.expiredNotified && isFuture(s.expired) && isPast(sub(s.expired, { weeks: 1 })))
      .forEach(subscription => {
        subscription.expiredNotified = true;
        this.notificationService.push({
          userId: subscription.userId,
          title: 'Заканчивается абонемент',
          description: `Воспользуйтесь занятиями до ${Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow' }).format(subscription.expired)} иначе они сгорят!`,
          icon: 'receipt',
          routerLink: null,
        });
      });
  }
}
