import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';

export class TestNotification implements NotificationDraft {
  userId: User['id'];
  title = 'Тестовое уведомление';
  description = 'Оно придёт в колокольчик если ты на сайте и в шторку если ты оффлайн';
  icon = 'bug_report';
  priority = 'high' as const;
  routerLink = ['', { outlets: { modal: ['welcome'] } }];
  webPushLink = 'schedule(modal:welcome)';
  smallImage = '/freepik__make-a-logo-volleyball-deepblueyellow-ball-in-the-__6694.jpeg';
  image = '/karusel_rimskaia.webp';

  constructor(userId: User['id']) {
    this.userId = userId;
  }
}
