import { Subscription } from '../models/subscription';


import { EventTypeIds } from "../../schedule/models/event-type-ids";

export const subscriptions: Subscription[] = [
  {
    id: 'f8d1e8e6-ad5b-4a97-97b8-8d7239af0b96',
    title: 'Разовый',
    amount: 1,
    expiredDays: 14,
    userLimit: 16,
    price: 1000,
    firstPrice: 650,
    icon: 'flag',
    eventTypeIds: [EventTypeIds.Group],
  },
  {
    id: '7aece885-b008-4626-a9c3-4b12517dbb22',
    title: 'Продвинутый',
    amount: 8,
    expiredDays: 45,
    userLimit: 16,
    popular: true,
    price: 7200,
    oldPrice: 8000,
    icon: 'accessible_forward',
    eventTypeIds: [EventTypeIds.Group],
  },
  {
    id: '2e711827-4aef-499a-9912-87b06d8fd6d6',
    title: 'Оптимальный',
    amount: 4,
    expiredDays: 30,
    userLimit: 16,
    price: 3800,
    oldPrice: 4000,
    icon: 'sports_handball',
    eventTypeIds: [EventTypeIds.Group],
  },

  {
    id: 'bed4b8f7-f6b4-474d-8dcf-8b19319bc5f8',
    title: 'Интенсив',
    amount: 1,
    expiredDays: 14,
    userLimit: 14,
    price: 1600,
    icon: 'local_fire_department',
    eventTypeIds: [EventTypeIds.Intensive],
  },
  {
    id: 'cdd8c2c2-b889-46c3-bd77-f33f9b08169c',
    title: 'Игровая тренировка',
    amount: 1,
    expiredDays: 14,
    userLimit: 14,
    price: 600,
    icon: 'scoreboard',
    eventTypeIds: [EventTypeIds.Game],
  },
];
