import { User } from '../../user/model/user';
import { NotificationDraft } from '../model/notification';
import { Event } from '../../schedule/model/event';
import { EventInstanceWarning } from '../../schedule/model/event-instance-warning';

export class CoachSubstitutionNotification implements NotificationDraft {
  userId: User['id'];
  title = 'Замена тренера';
  description: string; // `Тренировку проведёт ${event.substitution.name}. Бесплатная отмена за 10 часов!`;
  icon = 'swap_horiz';
  priority = 'high' as const;
  routerLink: string;
  webPushLink: string;
  smallImage?: string;

  constructor(userId: User['id'], eventId: Event['id'], coach: User, description?: EventInstanceWarning['description']) {
    this.userId = userId;
    this.webPushLink = this.routerLink = `/schedule/${eventId}`;
    this.description = `Тренировку проведёт ${coach.name}. ${description ?? ''}`;
    this.smallImage = coach.avatar;
  }
}
