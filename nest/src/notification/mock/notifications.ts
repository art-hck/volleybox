import { Notification } from '../models/notification';

export const notifications: Notification[] = [
  {
    id: '1',
    userId: '41e58e98-b55c-4a36-838b-5b49d1b4599c',
    title: 'Тренировка отменена',
    description: 'В связи с недобором игроков тренировка отменена.',
    icon: 'free_cancellation',
    unread: false,
    routerLink: 'schedule/5611482a2b986',
  },
  {
    id: '2',
    userId: '41e58e98-b55c-4a36-838b-5b49d1b4599c',
    title: 'Заканчиваются занития',
    description: 'Осталось 1 занятие. Новый абонемент можно купить в личном кабинете.',
    icon: 'receipt',
    unread: false,
    routerLink: [
      {
        outlets: {
          modal: ['profile', 'me'],
          sidebar: null,
        },
      },
    ],
  },
  {
    id: '3',
    userId: '41e58e98-b55c-4a36-838b-5b49d1b4599c',
    title: 'Заканчивается абонемент',
    description: 'Воспользуйтесь занятиями до 30.10.2024 иначе они сгонят!',
    icon: 'receipt',
    unread: false,
    routerLink: [
      {
        outlets: {
          modal: ['profile', 'me'],
          sidebar: null,
        },
      },
    ],
  },
  {
    id: '4',
    userId: '41e58e98-b55c-4a36-838b-5b49d1b4599c',
    title: 'Замена тренера',
    description: 'Тренировку проведёт Андрей Котов. Бесплатная отмена за 10 часов!',
    icon: 'swap_horiz',
    unread: false,
    routerLink: 'schedule/5611482a2b986',
  },
  {
    id: '5',
    userId: '41e58e98-b55c-4a36-838b-5b49d1b4599c',
    title: 'Перенос времени тренировки',
    description: 'В связи с техническими работами в зале тренировка перенесена на 10:00',
    icon: 'edit_calendar',
    unread: false,
    routerLink: 'schedule/5611482a2b986',
  },
];
