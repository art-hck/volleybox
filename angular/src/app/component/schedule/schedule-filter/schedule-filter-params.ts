import { Event } from '@nest/src/schedule/models/event';
import { ScheduleRequestTdo } from '@nest/src/schedule/dto/schedule-request-tdo';

export interface ScheduleFilterParams extends ScheduleRequestTdo {
  type?: Event['type']['id'][];
  coach?: Exclude<Event['coach'], undefined>['id'][];
  level?: Event['level']['id'][];
  place?: Event['place']['id'][];
}
