import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';

export class LongTimeNoSeeNotification implements NotificationDraft {
  title = '';
  description = '';
  icon = '';
  priority = 'low' as const;
  routerLink = '';
  webPushLink = '';

  constructor(public readonly userId: User['id']) {}
}
