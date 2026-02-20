import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';

export class SubscriptionPristineNotification implements NotificationDraft {
  title = 'Не использован абонемент';
  description = 'Вы приобрели абонемент но, похоже, забыли записаться на тренировку';
  icon = 'receipt';
  priority = 'high' as const;
  routerLink = '/schedule';
  webPushLink = '/schedule';

  constructor(public readonly userId: User['id']) {}
}
