import { User } from '../../user/models/user';
import { UserSubscription } from '../../subscription/models/user-subscription';

export interface EventLog {
  id: string;
  userId: User['id'];
  subscriptionId: UserSubscription['id'];
  date: Date;
}
