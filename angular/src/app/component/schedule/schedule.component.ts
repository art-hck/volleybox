import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  TemplateRef,
  viewChild,
  viewChildren
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from "@angular/common";
import { MatSidenavContent } from "@angular/material/sidenav";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { ThemeService } from '../../common/service/theme.service';
import {
  catchError,
  combineLatest,
  debounceTime,
  filter,
  map,
  merge,
  Observable,
  of,
  scan,
  shareReplay,
  skip,
  Subject,
  switchMap,
  tap,
  withLatestFrom
} from 'rxjs';
import { ScrollIntoViewDirective } from '../../common/directive/scroll-into-view.directive';
import { add, endOfWeek, startOfWeek } from "date-fns";
import { ScheduleService } from './schedule.service';
import { TZDate } from "@date-fns/tz";
import { ReactiveFormsModule } from '@angular/forms';
import { CheckboxGroupControlComponent } from '../../common/component/checkbox-group-control/checkbox-group-control.component';
import { ScheduleFilterComponent } from './schedule-filter/schedule-filter.component';
import { ScheduleFilterService } from './schedule-filter/schedule-filter.service';
import { filterSchedule } from './operator/filter-schedule.operator';
import { distinctUntilChangedFilters } from './operator/distinct-until-changed-filters.operator';
import { mapScheduleToWeeks } from './operator/map-schedule-to-weeks.operator';
import { Event } from '@nest/src/schedule/model/event';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScheduleFilterParams } from './schedule-filter/schedule-filter-params';
import { ScheduleRequest } from '@nest/src/schedule/model/schedule-request';
import { IsTodayPipe } from '../../common/pipe/is-today.pipe';
import { IsThisWeekPipe } from '../../common/pipe/is-this-week.pipe';
import { IsAfterPipe } from '../../common/pipe/is-after.pipe';
import { AddToDatePipe } from '../../common/pipe/add-to-date.pipe';
import { IsFuturePipe } from '../../common/pipe/is-future.pipe';
import { MatModule } from '../../common/module/mat.module';
import { ScheduleEventCreateComponent } from './schedule-event-create/schedule-event-create.component';
import { TIMEOUT_ERROR } from '../../common/token/timeout-error.token';
import { TIMEOUT_RETRY } from '../../common/token/timeout-retry.token';
import { HumanizeDatePipe } from '../../common/pipe/humanize-date.pipe';
import { UserService } from '../../common/service/user.service';
import { User } from '@nest/src/user/model/user';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule, RouterModule, MatModule, ScrollIntoViewDirective, ReactiveFormsModule, CheckboxGroupControlComponent, ScheduleFilterComponent, IsTodayPipe, IsThisWeekPipe, IsAfterPipe, AddToDatePipe, IsFuturePipe, ScheduleEventCreateComponent, HumanizeDatePipe],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScheduleComponent {
  readonly #platformID = inject(PLATFORM_ID);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly #dialog = inject(MatDialog);
  readonly #destroyRef = inject(DestroyRef);
  readonly #userService = inject(UserService);
  readonly #filterService = inject(ScheduleFilterService);
  readonly #scheduleService = inject(ScheduleService);
  readonly #dateFormat = Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow' }).format;
  readonly #now = new TZDate().withTimeZone('Europe/Moscow');
  readonly #dateFromDefault = this.#dateFormat(startOfWeek(this.#now));
  readonly #dateToDefault = this.#dateFormat(endOfWeek(this.#now));
  readonly #loading$ = new Subject<{ id: string; isLoading: boolean }>();

  readonly scheduleColTpl = viewChildren<ElementRef<HTMLElement>>('scheduleColTpl');
  readonly signedSuccessModalTpl = viewChild.required<TemplateRef<void>>('signedSuccessModal');
  readonly signedForbiddenModal = viewChild.required<TemplateRef<{ data: { event: Event } }>>('signedForbiddenModal');
  readonly themeService = inject(ThemeService);
  readonly timeoutError$ = inject(TIMEOUT_ERROR);
  readonly timeoutRetry$ = inject(TIMEOUT_RETRY);
  readonly loading$ = this.#loading$.pipe(debounceTime(100), scan((map: Map<string, boolean>, {
    id,
    isLoading
  }) => map.set(id, isLoading), new Map()));
  readonly isInitialAutoScroll = signal(true);
  readonly ratePlural = { one: 'оценка', few: 'оценки', other: 'оценок' };
  readonly user$ = this.#userService.user$;

  // Frontend filters
  readonly filterParams$ = this.#route.queryParams.pipe(
    map(({ type, coach, skill, place }) => ({ type, coach, skill, place } as ScheduleFilterParams)),
    distinctUntilChangedFilters,
    shareReplay(1),
  );

  readonly definedFilterParams$ = this.filterParams$.pipe(
    map(params => Object.entries(params).map(([name, value]) => ({ name, value })).filter(({ value }) => !!value?.length)),
    switchMap(params => this.#filterService.filters$.pipe(map(filters => params.map(param => filters.find(({ name }) => name === param.name)))))
  );

  // Backend filters
  readonly dateParams$ = this.#route.queryParams.pipe(
    map(({ dateFrom = this.#dateFromDefault, dateTo = this.#dateToDefault }) => ({ dateFrom, dateTo } as ScheduleRequest)),
    distinctUntilChangedFilters,
    shareReplay(1),
  );

  // Unfiltered schedule (clean data from backend)
  readonly schedule$ = combineLatest([this.dateParams$, this.#userService.user$])
    .pipe(switchMap(([params]) => this.#scheduleService.getSchedule(params)), shareReplay(1));

  // Main stream (filtered and grouped)
  readonly weeks$ = combineLatest([this.schedule$, this.filterParams$]).pipe(filterSchedule, mapScheduleToWeeks(this.dateParams$), shareReplay(1));

  readonly isLoading$ = merge(
    this.dateParams$.pipe(map(() => true)),
    this.schedule$.pipe(map(() => false)),
  ).pipe(skip(1)); // Не затемняем список при первой загрузке skip(1)

  readonly isSideNavOpened$: Observable<boolean> = this.themeService.isTablet$.pipe(
    withLatestFrom(this.#route.queryParams),
    map(([isTablet, queryParams]) => !isTablet && queryParams['side-nav-state'] !== "0")
  );

  changeWeek(weeks: number, sidenavContent: MatSidenavContent) {
    const { dateFrom, dateTo } = this.#route.snapshot.queryParams;
    this.#router.navigate([], {
      queryParams: {
        dateFrom: this.#dateFormat(add(dateFrom ?? this.#dateFromDefault, { weeks })),
        dateTo: this.#dateFormat(add(dateTo ?? this.#dateToDefault, { weeks }))
      },
      queryParamsHandling: "merge"
    }).then(() => sidenavContent.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  saveSidebarState(state: boolean) {
    this.#router.navigate([], {
      replaceUrl: true,
      queryParams: { 'side-nav-state': state ? null : '0' },
      queryParamsHandling: "merge"
    }).then();

    if (isPlatformBrowser(this.#platformID)) {
      localStorage.setItem('app-side-nav-state', state ? '1' : '0');
    }
  }

  signIn(event: Event) {
    this.#loading$.next({ id: event.id, isLoading: true });
    this.#scheduleService.signIn(event.id).pipe(
      withLatestFrom(this.#userService.user$.pipe(filter(Boolean))),
      map(([, user]) => {
        event.membersIds.push(user.id);
        this.#dialog.open(this.signedSuccessModalTpl(), { width: '328px', autoFocus: false });
      }),
      catchError((e: HttpErrorResponse) => {
        switch (e.status) {
          case HttpStatusCode.PaymentRequired:
            this.#router.navigate(['/schedule', event.id, 'buy']);
            break;
          case HttpStatusCode.Forbidden:
            this.#dialog.open(this.signedForbiddenModal(), { width: '328px', autoFocus: false, data: { event } });
            break;
        }
        return of(null);
      }),
      tap(() => this.#loading$.next({ id: event.id, isLoading: false })),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }

  signOut({ id, membersIds }: Event) {
    this.#loading$.next({ id, isLoading: true });
    this.#scheduleService.signOut(id).pipe(
      withLatestFrom(this.#userService.user$.pipe(filter(Boolean))),
      map(([, user]) => membersIds.splice(membersIds.indexOf(user.id), 1)),
      catchError(() => of(null)),
      tap(() => this.#loading$.next({ id, isLoading: false })),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }

  create() {
    this.#dialog.open(ScheduleEventCreateComponent, { width: '800px', autoFocus: false });
  }
}
