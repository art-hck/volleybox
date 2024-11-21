import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, shareReplay } from 'rxjs';
import { ScheduleService } from '../schedule.service';


@Injectable({
  providedIn: 'root'
})
export class ScheduleFilterService {
  readonly #scheduleService = inject(ScheduleService);
  readonly filters$: Observable<{
    title: string,
    name: string,
    data: { value: string | number, label: string }[],
    expanded: boolean
  }[]> = forkJoin([
    this.#scheduleService.getEventLevels(),
    this.#scheduleService.getEventTypes(),
    this.#scheduleService.getEventPlaces(),
    this.#scheduleService.getCoaches(),
  ]).pipe(map(([eventLevels, eventTypes, eventPlaces, coaches]) => [
      { title: 'Зал', name: 'place', data: eventPlaces.map(p => ({ value: p.id, label: p.name })), expanded: true },
      {
        title: 'Уровень',
        name: 'level',
        data: eventLevels.map(e => ({ value: e.id, label: e.name })),
        expanded: true
      },
      { title: 'Тренер', name: 'coach', data: coaches.map(c => ({ value: c.id, label: c.name ?? '' })), expanded: true },
      { title: 'Тип тренировки', name: 'type', data: eventTypes.map((e) => ({ value: e.id, label: e.name })), expanded: true },
    ]),
    shareReplay(1)
  );
}
