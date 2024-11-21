import { Subscription } from './subscription';
import { Event } from '../../schedule/models/event';
import { User } from '../../user/models/user';

export interface UserSubscription extends Pick<Subscription, 'amount' | 'eventTypeIds'> {
  id: string;
  userId: User['id'];
  expired: Date;
  eventIds: Event['id'][];
}
