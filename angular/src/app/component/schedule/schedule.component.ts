import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, PLATFORM_ID, signal, viewChildren } from '@angular/core';
import { CommonModule, isPlatformBrowser } from "@angular/common";
import { MatSidenavContent } from "@angular/material/sidenav";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { ThemeService } from '../../common/service/theme.service';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  debounceTime,
  filter,
  finalize,
  map,
  merge,
  Observable,
  of,
  retry,
  scan,
  shareReplay,
  skip,
  Subject,
  switchMap,
  tap,
  throwError,
  throwIfEmpty,
  withLatestFrom
} from 'rxjs';
import { ScrollIntoViewDirective } from '../../common/directive/scroll-into-view.directive';
import { add, endOfWeek, isFuture, startOfWeek, sub } from "date-fns";
import { ScheduleService } from './schedule.service';
import { TZDate } from "@date-fns/tz";
import { ReactiveFormsModule } from '@angular/forms';
import { ScheduleFilterComponent } from './filter/schedule-filter.component';
import { ScheduleFilterService } from './filter/schedule-filter.service';
import { filterSchedule } from './operator/filter-schedule.operator';
import { distinctUntilChangedFilters } from './operator/distinct-until-changed-filters.operator';
import { mapScheduleToWeeks } from './operator/map-schedule-to-weeks.operator';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScheduleFilterParams } from './filter/schedule-filter-params';
import { ScheduleRequest } from '@nest/src/schedule/request/schedule.request';
import { IsTodayPipe } from '../../common/pipe/is-today.pipe';
import { IsThisWeekPipe } from '../../common/pipe/is-this-week.pipe';
import { AddToDatePipe } from '../../common/pipe/add-to-date.pipe';
import { IsFuturePipe } from '../../common/pipe/is-future.pipe';
import { MatModule } from '../../common/module/mat.module';
import { ScheduleEventCreateComponent } from './event-create/schedule-event-create.component';
import { TIMEOUT_ERROR } from '../../common/token/timeout-error.token';
import { TIMEOUT_RETRY } from '../../common/token/timeout-retry.token';
import { UserService } from '../../common/service/user.service';
import { EventModalForbiddenComponent } from './event-modal-forbidden/event-modal-forbidden.component';
import { EventModalSuccessComponent } from './event-modal-success/event-modal-success.component';
import { IsInPipe } from '../../common/pipe/is-in.pipe';
import { EventModalSignOutComponent } from './event-modal-sign-out/event-modal-sign-out.component';
import { SwipeDirective } from '../../common/directive/swipe.directive';
import EventBuyComponent from './event-buy/event-buy.component';
import { HasRolesPipe } from '../../common/pipe/has-roles.pipe';
import { Event } from '../../common/model/event';
import { AuthService } from '../../common/service/auth.service';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule, RouterModule, MatModule, ScrollIntoViewDirective, ReactiveFormsModule, ScheduleFilterComponent, IsTodayPipe, IsThisWeekPipe, AddToDatePipe, IsFuturePipe, IsInPipe, SwipeDirective, HasRolesPipe],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class ScheduleComponent {
  readonly #platformID = inject(PLATFORM_ID);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly #dialog = inject(MatDialog);
  readonly #destroyRef = inject(DestroyRef);
  readonly #authService = inject(AuthService);
  readonly #userService = inject(UserService);
  readonly #filterService = inject(ScheduleFilterService);
  readonly #scheduleService = inject(ScheduleService);
  readonly #dateFormat = Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow' }).format;
  readonly #now = new TZDate().withTimeZone('Europe/Moscow');
  readonly #dateFromDefault = this.#dateFormat(startOfWeek(this.#now));
  readonly #dateToDefault = this.#dateFormat(endOfWeek(this.#now));
  readonly #loading$ = new Subject<{ id: string; state: boolean }>();

  readonly scheduleColTpl = viewChildren<ElementRef<HTMLElement>>('scheduleColTpl');
  readonly themeService = inject(ThemeService);
  readonly timeoutError$ = inject(TIMEOUT_ERROR);
  readonly timeoutRetry$ = inject(TIMEOUT_RETRY);
  readonly loading$ = this.#loading$.pipe(debounceTime(100), scan((map: Map<string, boolean>, { id, state }) => map.set(id, state), new Map()));
  readonly isInitialAutoScroll = signal(true);
  readonly ratePlural = { one: 'оценка', few: 'оценки', other: 'оценок' };
  readonly user$ = this.#userService.user$;
  readonly scheduleRefresh$ = new BehaviorSubject<void>(undefined);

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
  readonly schedule$ = combineLatest([this.dateParams$, this.#authService.isSignedIn$, this.scheduleRefresh$])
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

  signIn({ id, type }: Event) {
    this.#loading$.next({ id, state: true });
    const result$ = this.#scheduleService.signIn(id).pipe(
      withLatestFrom(this.schedule$, this.#userService.user$.pipe(filter(Boolean))),
      map(([, events, user]) => {
        const event = events.find(event => event.id === id) ?? null;
        if (event) event.membersIds = [...event.membersIds, user.id];
        this.#dialog.open(EventModalSuccessComponent, { width: '328px' });
        return event;
      }),
      retry({
        delay: (response: HttpErrorResponse) => {
          // this.schedule$.pipe(map(events => events.find(event => event.id === id!)), shareReplay(1))
          switch (response.status) {
            case HttpStatusCode.PaymentRequired:
              return this.#dialog.open(EventBuyComponent, {
                width: '360px',
                panelClass: 'app-responsive-modal',
                data: { type }
              }).afterClosed().pipe(filter(Boolean), throwIfEmpty());
            case HttpStatusCode.Forbidden:
              this.#dialog.open(EventModalForbiddenComponent, { width: '328px', data: response });
              break;
          }

          return throwError(() => response);
        }
      }),

      finalize(() => this.#loading$.next({ id, state: false })),
      shareReplay(1)
    );
    result$.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe();
    return result$;
  }

  signOut(event: Event) {
    const isFreeSignOut = isFuture(sub(event.date, { hours: 10 }));
    const confirmation$ = isFreeSignOut ? of(true) : this.#dialog.open(EventModalSignOutComponent, { width: '328px' }).afterClosed();

    const result$ = confirmation$.pipe(
      filter(Boolean),
      tap(() => this.#loading$.next({ id: event.id, state: true })),
      switchMap(() => this.#scheduleService.signOut(event.id)),
      withLatestFrom(this.schedule$, this.#userService.user$.pipe(filter(Boolean))),
      map(([, events, user]) => {
        const e = events.find(({ id }) => event.id === id);
        if (e) e.membersIds = e.membersIds.filter(id => id !== user.id);
      }),
      catchError(() => of(null)),
      tap(() => this.#loading$.next({ id: event.id, state: false })),
      shareReplay(1)
    );
    result$.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe();
    return result$;
  }

  create(dstart?: Date) {
    const modal = this.#dialog.open(ScheduleEventCreateComponent, {
      panelClass: 'app-responsive-modal',
      backdropClass: ['app-responsive-backdrop'],
      width: '650px',
      data: { dstart }
    });

    modal.afterClosed().pipe(filter(Boolean), takeUntilDestroyed(this.#destroyRef)).subscribe(() => {
      this.scheduleRefresh$.next();
    });
  }
}
