import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';

export class WelcomeNotification implements NotificationDraft {
  title = 'Вперёд, к новым достижениям!';
  description = 'Тут небольшой гайд как у нас всё устроено :) Не стесняйся писать нам в telegram!';
  icon = 'emoji_events';
  priority = 'low' as const;
  routerLink = ['', { outlets: { modal: ['welcome'] } }];

  constructor(public readonly userId: User['id']) {}
}
