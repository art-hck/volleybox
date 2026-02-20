import { map } from 'rxjs';

import { ScheduleFilterParams } from "../filter/schedule-filter-params";
import { Event } from '../../../common/model/event';

export const filterSchedule = map<[Event[], Partial<ScheduleFilterParams>], Event[]>(([schedule, filter]) => {
  return schedule.filter(item =>
    (!filter.type?.length || filter.type.includes(item.type.id)) &&
    (!filter.coach?.length || item.coach && filter.coach.includes(item.coach.id)) &&
    (!filter.skill?.length || filter.skill.includes(item.skill.id)) &&
    (!filter.place?.length || filter.place.includes(item.place.id))
  );
});
