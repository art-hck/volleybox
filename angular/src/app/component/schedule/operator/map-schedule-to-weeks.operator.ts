import { map, Observable, OperatorFunction, pipe, withLatestFrom } from 'rxjs';
import { Event } from '@nest/src/schedule/models/event';
import { eachDayOfInterval, isAfter, isSameDay } from 'date-fns';
import { TZDate } from '@date-fns/tz';
import { ScheduleFilterParams } from "../schedule-filter/schedule-filter-params";

export type Week = { date: Date, events: Event[] }[];

export const mapScheduleToWeeks = (params$: Observable<ScheduleFilterParams>): OperatorFunction<Event[], Week> => {
  return pipe(
    withLatestFrom(params$),
    map(([schedule, params]) => {
      return eachDayOfInterval({
        start: params.dateFrom,
        end: params.dateTo
      }).map(weekDate => ({
        date: new TZDate(weekDate).withTimeZone('Europe/Moscow'),
        events: schedule.filter(({ date }) => isSameDay(date, weekDate)).sort((a, b) => {
          return isAfter(a.date, b.date) ? 1 : a.date === b.date ?
            a.level.weight > b.level.weight ? 1 : a.level.weight === b.level.weight ?
              a.type.weight < b.type.weight ? 1 : -1 : -1 : -1;
        })
      }));
    })
  );
};
