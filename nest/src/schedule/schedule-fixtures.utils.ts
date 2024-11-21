import { users } from '../user/mocks/users';
import { eventPlaces } from './mocks/event-places';
import { EventTemplate } from './models/event-template';
import { EventInstance } from './models/event-instance';
import { isPast, isThisWeek } from 'date-fns';
import { EventRepeatRule } from './models/event-repeat-rule';
import { RRule } from 'rrule';

export const randomRate = () => ({
  value: +(Math.random() * (5 - 4.8) + 4.8).toFixed(1),
  count: +(Math.random() * (576 - 50) + 50).toFixed(0),
});
export const randomMembers = ([min, max] = [0, 14]) =>
  users
    .filter(({ role, id }) => role === 'user' && id)
    .map(({ id }) => id)
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.floor(Math.random() * (max - min)) + min);

export const rndEl = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

export const dubrovka = eventPlaces.find(e => e.id === '30a36140-d525-4a5c-ac4b-0c0a7dfc1aed')!;
export const nika = eventPlaces.find(e => e.id === '9e20946b-e5cf-4dbf-a938-0187b780cfd1')!;
export const rimskaya = eventPlaces.find(e => e.id === '062aa3f0-7fb1-48a9-95bd-8a5d447ed6fe')!;
export const kotov = users.find(c => c.id === '55f26a18-0944-4299-b6f5-a2a1b257a6b0')!;
export const fetisova = users.find(c => c.id === 'b887947c-6493-498d-a12e-cbb009834804')!;
export const cherema = users.find(c => c.id === 'da66ed48-57c8-47ba-9005-87fbd40d8f9e')!;

export function partialEventInstanceRandom({ coach }: EventTemplate, start: Date) {
  const substitution = coach && Math.random() > 0.9 ? rndEl(users.filter(u => u.role === 'coach' && u.id !== coach.id)) : undefined;
  const canceled = Math.random() > 0.97;
  const substitutionWarning = substitution && {
    title: 'Замена тренера!',
    description: `В связи с параллельным проведением игры у команды OxyGen тренировку будет вести ${substitution.name}.`,
  };
  const canceledWarning = canceled && {
    title: 'Тренировка отменена!',
    description: `В связи с недобором участников тренировка отменена`,
  };
  const warning = canceledWarning || substitutionWarning || undefined;
  const members = randomMembers(isThisWeek(start) || isPast(start) ? [8, 14] : [0, 4]);
  const partialEvent: Partial<EventInstance> & Pick<EventInstance, 'members'> = { substitution, canceled, warning, members };
  return partialEvent;
}

const until = new Date('2025-12-13');
export const eventRepeatRules: EventRepeatRule[] = [
  { templateId: '31f8100ff79dc', rule: { dtstart: new Date('2024-01-08T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: '34162f6541f87', rule: { dtstart: new Date('2024-01-08T20:00+03:00'), until, freq: RRule.WEEKLY, byweekday: ['MO', 'FR'] } },
  { templateId: 'befc692e4a131', rule: { dtstart: new Date('2024-01-08T20:00+03:00'), until, freq: RRule.WEEKLY, byweekday: ['MO', 'TH'] } },
  { templateId: '1f212c830ed83', rule: { dtstart: new Date('2024-01-09T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: '47adca0c2f8a6', rule: { dtstart: new Date('2024-01-09T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: 'd5be70f674cc7', rule: { dtstart: new Date('2024-01-09T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: 'd41936a58d1a1', rule: { dtstart: new Date('2024-01-10T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: '4c8fbb104708b', rule: { dtstart: new Date('2024-01-10T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: 'b39466a99f293', rule: { dtstart: new Date('2024-01-11T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: '300a451c4d61a', rule: { dtstart: new Date('2024-01-12T20:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: '03a1a3b2726a6', rule: { dtstart: new Date('2024-01-13T11:00+03:00'), until, freq: RRule.WEEKLY } },
  { templateId: '9537543c8f849', rule: { dtstart: new Date('2024-10-13T20:00+03:00'), count: 5, freq: RRule.MONTHLY, bymonthday: [1, 15] } },
];
