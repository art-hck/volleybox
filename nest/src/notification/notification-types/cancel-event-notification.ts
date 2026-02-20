import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';
import { Event } from '../../schedule/model/event';
import { EventInstanceWarning } from '../../schedule/model/event-instance-warning';

export class CancelEventNotification implements NotificationDraft {
  userId: User['id'];
  title = 'Тренировка отменена';
  description: string; // 'В связи с недобором игроков тренировка отменена.';
  icon = 'event_busy';
  priority = 'high' as const;
  routerLink: string;
  webPushLink: string;

  constructor(userId: User['id'], eventId: Event['id'], description?: EventInstanceWarning['description']) {
    this.userId = userId;
    this.webPushLink = this.routerLink = `/schedule/${eventId}`;
    this.description = description ?? '';
  }
}
