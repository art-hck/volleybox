import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';
import { Event } from '../../schedule/model/event';

export class EventUpdateNotification implements NotificationDraft {
  title = 'Информация о тренировке обновлена';
  description = 'Изменения в тренировке на которую вы записаны! Бесплатная отмена за 10 часов!';
  icon = 'edit_calendar';
  priority = 'high' as const;
  routerLink: string;
  webPushLink: string;

  constructor(
    public readonly userId: User['id'],
    eventId: Event['id'],
  ) {
    this.routerLink = this.webPushLink = `/schedule/${eventId}`;
  }
}
