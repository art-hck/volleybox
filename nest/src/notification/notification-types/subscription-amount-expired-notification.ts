import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';

export class SubscriptionAmountExpiredNotification implements NotificationDraft {
  title = 'Заканчиваются занития';
  description = 'Осталось 1 занятие. Новый абонемент можно купить в личном кабинете.';
  icon = 'receipt';
  routerLink = ['', { outlets: { modal: ['profile', 'me'] } }];
  priority = 'low' as const;

  constructor(public readonly userId: User['id']) {}
}
