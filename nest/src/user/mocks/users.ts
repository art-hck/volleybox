import { User } from '../models/user';

export const users: User[] = [
  {
    id: 'b887947c-6493-498d-a12e-cbb009834804',
    phone: '',
    name: 'Фетисова Анастасия',
    role: 'coach',
    description: 'Коротенький веселый текст о тренере',
  },
  {
    id: 'da66ed48-57c8-47ba-9005-87fbd40d8f9e',
    phone: '',
    name: 'Черемиссина Оксана',
    role: 'coach',
    description: 'Не даст на тренировке твоему сердцу остынуть',
  },
  {
    id: '55f26a18-0944-4299-b6f5-a2a1b257a6b0',
    phone: '',
    name: 'Котов Андрей',
    role: 'coach',
    description: 'Действующий доигровщик в суперлиге (МГТУ).',
  },
  {
    id: 'ec40421b-8966-411e-8cbb-ff66358aab8b',
    phone: '',
    name: 'Гнатюк Андрей',
    role: 'coach',
    description: 'Выкрутит твою технику на максимум',
  },
  {
    id: 'c4c03033-ae93-4bac-9f8b-6b837baf6276',
    phone: '',
    name: 'Михайлов Антон',
    role: 'coach',
    description: 'Убивает ноги в хлам',
  },
  {
    id: '8b2ca0fa-7b6b-4b4e-814b-83ee65f92be9',
    phone: '',
    name: 'Зленко Дарья',
    role: 'coach',
    description: 'Коротенький веселый текст о тренере',
  },
  {
    id: '18958afd-1207-4017-a226-b71648d45c83',
    phone: '',
    name: 'Бубнов Матвей',
    role: 'coach',
    description: 'Коротенький веселый текст о тренере',
  },
  ...Array(100)
    .fill('')
    .map(() => ({
      id: Math.random().toString(16).slice(2),
      phone: '90' + (Math.random() * 99999999).toFixed(0),
      name: Math.random().toString(16).slice(2),
      role: 'user' as const,
      description: '',
    })),
  {
    id: '41e58e98-b55c-4a36-838b-5b49d1b4599c',
    phone: '9091517667',
    name: 'Байдин Артём',
    role: 'user' as const,
    birthDate: new Date('1991-08-17'),
    gameRole: ['libero'],
    experience: 4,
    height: 178,
    // level: eventLevels[2],
    description: '',
  },
  {
    id: '33b1049b-664e-4715-aca8-21c659599b55',
    phone: '9258873772',
    name: 'Торопов Даниил',
    role: 'admin' as const,
    description: '',
  },
  {
    id: '62af1ccf-3bd9-4a19-836f-560fe068f8dc',
    phone: '9825529329',
    name: 'Попов Илья',
    role: 'user' as const,
    description: '',
  },
];
