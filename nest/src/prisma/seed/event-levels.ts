import { Event } from '../../schedule/model/event';

export const eventLevels: Event['skill'][] = [
  {
    id: '288399d6-afb2-42d4-b816-440754d503db',
    name: 'Начальный',
    shortname: 'Нач',
    alias: 'beginner',
    weight: 0,
  },
  {
    id: 'e7aa2a99-e525-48cf-81e0-14d035c80909',
    name: 'Начальный +',
    shortname: 'Нач +',
    alias: 'beginnerPlus',
    weight: 10,
  },
  {
    id: '751a5f03-87f1-45d5-b2ed-f77ef5331e41',
    name: 'Средний',
    shortname: 'Сред',
    alias: 'advanced',
    weight: 90,
  },
  {
    id: '33845402-01f7-4769-b904-e99252d9d55f',
    name: 'Средний +',
    shortname: 'Сред +',
    alias: 'advancedPlus',
    weight: 100,
  },
];
