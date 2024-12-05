import { SubscriptionBase } from './subscription';
import { Event } from '../../schedule/model/event';
import { User } from '../../user/model/user';
import { Expose, Transform } from 'class-transformer';
import { EventInstance } from '../../schedule/model/event-instance';

export class UserSubscription extends SubscriptionBase {
  @Expose() id!: string;
  @Expose() userId!: User['id'];
  @Expose() expired!: Date;
  @Expose() @Transform(({ obj: { events = [] } }) => (events as EventInstance[]).map(({ id }) => id)) eventIds!: Event['id'][];
  @Expose() expiredNotified?: boolean;
  @Expose() amountNotified?: boolean;
}
