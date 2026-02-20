import { EventTemplate } from './event-template';
import { EventInstance } from './event-instance';

export type InstanceFields = Partial<Omit<EventInstance, 'id' | 'index' | 'substitution'>>;
export type TemplateFields = Partial<Omit<EventTemplate, 'id' | 'rate'>>;

export type EventPatch = InstanceFields & TemplateFields;
