import { SubscriptionBase } from './subscription';
import { User } from '../../user/model/user';
import { Expose, Transform, Type } from 'class-transformer';
import { Uuid } from '../../prisma/model/uuid';
import { EventInstance } from '../../schedule/model/event-instance';
import { Event } from '../../schedule/model/event';

export class UserSubscription {
  @Expose() id!: Uuid;
  @Expose() @Type(() => SubscriptionBase) subscription!: SubscriptionBase;
  @Expose() teamId!: User['id'];
  @Expose() @Transform(({ obj: { events = [] } }) => (events as EventInstance[]).map(({ id }) => id)) eventIds!: Event['id'][];
  @Expose() expired!: Date;
  @Expose() created!: Date;
  @Expose() expiredNotified?: boolean;
  @Expose() amountNotified?: boolean;
  @Expose() pristineNotified?: boolean;
  @Expose() frozenStart?: Date;
  @Expose() frozenEnd?: Date;
}
