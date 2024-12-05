import { Event } from '@nest/src/schedule/model/event';
import { ScheduleRequest } from '@nest/src/schedule/model/schedule-request';

export interface ScheduleFilterParams extends ScheduleRequest {
  type?: Event['type']['id'][];
  coach?: Exclude<Event['coach'], undefined>['id'][];
  skill?: Event['skill']['id'][];
  place?: Event['place']['id'][];
}
