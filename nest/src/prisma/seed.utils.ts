import { users } from './seed/users';
import { eventPlaces } from './seed/event-places';
import { EventTemplate } from '../schedule/model/event-template';
import { EventInstance } from '../schedule/model/event-instance';
import { isPast, sub } from 'date-fns';
import { User } from '../user/model/user';
import { v4 } from 'uuid';

export function randomRate() {
  return {
    value: +(Math.random() * (5 - 4.8) + 4.8).toFixed(1),
    count: +(Math.random() * (576 - 50) + 50).toFixed(0),
  };
}

export function randomMembers([min, max] = [0, 14]) {
  return users
    .filter(({ roles, id }) => roles.includes('user') && id)
    .map(({ id }) => id)
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.floor(Math.random() * (max + 1 - min)) + min);
}

export function rndEl<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function partialEventInstanceRandom(limit: EventTemplate['limit'], start: Date, coachId?: User['id'] | null) {
  const substitution = coachId && Math.random() > 0.9 ? rndEl(users.filter(u => u.roles.includes('coach') && u.id !== coachId)) : undefined;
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
  const membersIds = randomMembers(isPast(sub(start, { days: 3 })) ? [limit - 6, limit] : isPast(sub(start, { days: 7 })) ? [0, 4] : [0, 0]);
  const partialEvent: Partial<EventInstance> & Pick<EventInstance, 'membersIds'> = { substitution, canceled, warning, membersIds };
  return partialEvent;
}

const coachIdsMapping = {
  kotov: '55f26a18-0944-4299-b6f5-a2a1b257a6b0',
  fetisova: 'b887947c-6493-498d-a12e-cbb009834804',
  cherema: 'da66ed48-57c8-47ba-9005-87fbd40d8f9e',
};
const placesIdsMapping = {
  dubrovka: '30a36140-d525-4a5c-ac4b-0c0a7dfc1aed',
  nika: '9e20946b-e5cf-4dbf-a938-0187b780cfd1',
  rimskaya: '062aa3f0-7fb1-48a9-95bd-8a5d447ed6fe',
};

export function getCoachByName(name: keyof typeof coachIdsMapping) {
  return users.find(c => c.id === coachIdsMapping[name])!;
}

export function getPlaceByName(name: keyof typeof placesIdsMapping) {
  return eventPlaces.find(c => c.id === placesIdsMapping[name])!;
}

export function mockUser(user: Partial<User>): User {
  return {
    id: v4(),
    phone: '90' + (Math.random() * 99999999).toFixed(0),
    roles: ['user'],
    gameRoles: [],
    ...user,
  };
}
