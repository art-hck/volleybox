import { UserSubscription } from 'src/subscription/model/user-subscription';
import { Event } from 'src/schedule/model/event';

export interface UserInfo {
  subscriptions: UserSubscription[];
  events: Event[];
}
