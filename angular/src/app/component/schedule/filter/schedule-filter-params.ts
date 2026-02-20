import { EventType } from '@nest/src/schedule/model/event-type';
import { ScheduleRequest } from '@nest/src/schedule/request/schedule.request';
import { Skill } from '@nest/src/skill/model/skill';
import { Place } from '@nest/src/place/model/place';
import { User } from '@nest/src/user/model/user';

export interface ScheduleFilterParams extends ScheduleRequest {
  type?: EventType['id'][];
  coach?: User['id'][];
  skill?: Skill['id'][];
  place?: Place['id'][];
}
