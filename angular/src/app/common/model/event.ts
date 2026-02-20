import { Event as EventNest } from '@nest/src/schedule/model/event';
import { EventType } from '@nest/src/schedule/model/event-type';
import { Skill } from '@nest/src/skill/model/skill';
import { Place } from '@nest/src/place/model/place';
import { User } from '@nest/src/user/model/user';
import { Team } from '@nest/src/team/model/team';

export type Event = EventNest & {
  type: EventType;
  skill: Skill;
  place: Place;
  substitution?: User;
  coach?: User;
  team?: Team;
};
