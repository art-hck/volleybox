import { distinctUntilChanged } from 'rxjs';

import { ScheduleFilterParams } from '../schedule-filter/schedule-filter-params';

export const distinctUntilChangedFilters = distinctUntilChanged<ScheduleFilterParams>((a, b) => {
  return Object.entries(a).every(([k, v]) => v === b[k as keyof ScheduleFilterParams]) && Object.entries(a).length === Object.entries(b).length;
});
