import { Event } from '../../schedule/models/event';

export interface Subscription {
  id: string;
  title: string;
  amount: number;
  expiredDays: number;
  userLimit: number;
  price: number;
  icon: string;
  eventTypeIds: Event['type']['id'][];

  popular?: boolean;
  oldPrice?: number;
  firstPrice?: number;
}
