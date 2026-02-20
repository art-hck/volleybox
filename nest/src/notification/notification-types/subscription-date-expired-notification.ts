import { NotificationDraft } from '../model/notification';
import { format } from 'date-fns';
import { UserSubscription } from '../../subscription/model/user-subscription';
import { Uuid } from '../../prisma/model/uuid';

export class SubscriptionDateExpiredNotification implements NotificationDraft {
  title = 'Заканчивается абонемент';
  description: string;
  userId: Uuid;
  icon = 'receipt';
  priority = 'low' as const;
  routerLink = '';
  webPushLink = '';

  constructor(userSubscription: UserSubscription) {
    this.userId = userSubscription.userId;
    this.description = `Воспользуйтесь занятиями до ${format(userSubscription.expired, 'dd.MM.yyyy')}, иначе они сгорят!`;
  }
}
