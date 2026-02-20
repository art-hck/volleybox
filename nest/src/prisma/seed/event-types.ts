import { EventType } from '../../schedule/model/event-type';

export const eventTypes: EventType[] = [
  {
    id: '5ef85332-bd29-41d9-93d6-8e7f827d9435',
    alias: 'group',
    name: 'Групповая тренировка',
    shortName: 'Тренировка',
    weight: 10,
  },
  {
    id: '2c0a87f3-4743-4dc1-83f6-ca36550d5795',
    alias: 'intensive',
    name: 'Интенсив',
    shortName: 'Интенсив',
    weight: 1000,
  },
  {
    id: '20e5f798-e940-4a8e-ade8-d8e48c902c48',
    alias: 'game',
    name: 'Игровая тренировка',
    shortName: 'Игра',
    weight: 100,
  },
];
