import { eventTypes } from './event-types';
import { eventLevels } from './event-levels';
import { cherema, dubrovka, fetisova, kotov, nika, randomRate, rimskaya } from '../schedule-fixtures.utils';
import { EventTemplate } from '../models/event-template';
import { teams } from '../../user/mocks/teams';

export const eventTemplates: EventTemplate[] = [
  { id: '31f8100ff79dc', type: eventTypes[0], level: eventLevels[1], place: dubrovka, coach: fetisova, limit: 14, gender: 'female', duration: 120 },
  {
    id: '34162f6541f87',
    type: eventTypes[0],
    level: eventLevels[3],
    place: dubrovka,
    coach: cherema,
    limit: 14,
    duration: 120,
    team: teams[0],
    rate: randomRate(),
  },
  { id: 'befc692e4a131', duration: 120, type: eventTypes[0], level: eventLevels[2], place: nika, coach: kotov, limit: 14, team: teams[1] },
  { id: '1f212c830ed83', duration: 120, type: eventTypes[0], level: eventLevels[0], place: rimskaya, coach: kotov, limit: 14 },
  { id: '47adca0c2f8a6', duration: 120, type: eventTypes[2], level: eventLevels[2], place: nika, limit: 14 },
  { id: 'd5be70f674cc7', duration: 120, type: eventTypes[0], level: eventLevels[2], place: nika, coach: cherema, limit: 14, isPopular: true },
  { id: 'd41936a58d1a1', duration: 120, type: eventTypes[0], level: eventLevels[1], place: rimskaya, coach: kotov, limit: 14 },
  {
    id: '4c8fbb104708b',
    duration: 120,
    type: eventTypes[0],
    level: eventLevels[3],
    place: nika,
    coach: cherema,
    limit: 14,
    rate: randomRate(),
    isPopular: true,
  },
  { id: 'b39466a99f293', duration: 120, type: eventTypes[2], level: eventLevels[2], place: nika, limit: 14 },
  { id: '300a451c4d61a', duration: 120, type: eventTypes[0], level: eventLevels[0], place: nika, coach: fetisova, limit: 14 },
  { id: '03a1a3b2726a6', duration: 120, type: eventTypes[0], level: eventLevels[2], place: nika, coach: cherema, limit: 14, rate: randomRate() },
  { id: '9537543c8f849', duration: 120, type: eventTypes[1], level: eventLevels[2], place: nika, coach: fetisova, limit: 8 },
];
