import { map } from 'rxjs';
import { Event } from '@nest/src/schedule/models/event';

import { ScheduleFilterParams } from "../schedule-filter/schedule-filter-params";

export const filterSchedule = map<[Event[], Partial<ScheduleFilterParams>], Event[]>(([schedule, filter]) => {
  return schedule.filter(item =>
    (!filter.type?.length || filter.type.includes(item.type.id)) &&
    (!filter.coach?.length || item.coach && filter.coach.includes(item.coach.id)) &&
    (!filter.level?.length || filter.level.includes(item.level.id)) &&
    (!filter.place?.length || filter.place.includes(item.place.id))
  );
});
