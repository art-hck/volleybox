import { EventTemplate } from './event-template';
import { EventInstance, EventInstanceWithMembers } from './event-instance';

export type Event = EventTemplate & EventInstance;

export type EventWithMembers = EventTemplate & EventInstanceWithMembers;
