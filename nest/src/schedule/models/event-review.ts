import { User } from '../../user/models/user';
import { Event } from './event';

export interface EventReview {
  id: string;
  eventId: Event['id'];
  userId: User['id'];
  value: number;
  comment?: string;
}
