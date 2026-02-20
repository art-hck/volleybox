import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, filter, map, Observable, of, shareReplay, switchMap, tap, withLatestFrom } from 'rxjs';
import { ScheduleService } from '../schedule.service';
import { Title } from '@angular/platform-browser';
import { MatDialogTemplateDirective } from '../../../common/directive/mat-dialog-template.directive';
import { MatModule } from '../../../common/module/mat.module';
import { HumanizeDatePipe } from '../../../common/pipe/humanize-date.pipe';
import { AbbreviationPipe } from '../../../common/pipe/abbreviation.pipe';
import { AddToDatePipe } from '../../../common/pipe/add-to-date.pipe';
import { CapitalizePipe } from '../../../common/pipe/capitalize.pipe';
import { DurationPipe } from '../../../common/pipe/duration.pipe';
import { GameRoleNamePipe } from '../../../common/pipe/game-role-name.pipe';
import { IsFuturePipe } from '../../../common/pipe/is-future.pipe';
import { StringToColorPipe } from '../../../common/pipe/string-to-color.pipe';
import { UserNamePipe } from '../../../common/pipe/user-name.pipe';
import { UserService } from '../../../common/service/user.service';
import ScheduleComponent from '../schedule.component';
import { IsInPipe } from '../../../common/pipe/is-in.pipe';
import { CarouselComponent } from '../../../common/component/carousel/carousel.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HasRolesPipe } from '../../../common/pipe/has-roles.pipe';
import { EventModalCancelComponent } from '../event-modal-cancel/event-modal-cancel.component';
import { MatDialog } from '@angular/material/dialog';
import { EventCancelRequest } from '@nest/src/schedule/request/event-cancel.request';
import { EventModalSubstitutionComponent } from '../event-modal-substitution/event-modal-substitution.component';
import { EventCoachSubstitutionRequest } from '@nest/src/schedule/request/event-coach-substitution.request';
import { EntityService } from '../../../common/service/entity.service';
import { Event } from '../../../common/model/event';

@Component({
  selector: 'app-event',
  standalone: true,
  imports: [CommonModule, MatModule, MatDialogTemplateDirective, HumanizeDatePipe, AbbreviationPipe, AddToDatePipe, CapitalizePipe, DurationPipe, GameRoleNamePipe, IsFuturePipe, StringToColorPipe, UserNamePipe, IsInPipe, CarouselComponent, HasRolesPipe],
  providers: [DatePipe],
  templateUrl: './event.component.html',
  styleUrl: './event.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class EventComponent {
  readonly router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #dialog = inject(MatDialog);
  readonly #scheduleService = inject(ScheduleService);
  readonly #entityService = inject(EntityService);
  readonly #title = inject(Title);
  readonly #scheduleComponent = inject(ScheduleComponent);
  readonly #destroyRef = inject(DestroyRef);
  readonly #humanizeDatePipe = new HumanizeDatePipe();
  readonly #eventId$ = this.#route.paramMap.pipe(map(params => params.get('id')), filter(Boolean));
  readonly loading$ = this.#scheduleComponent.loading$;
  readonly event$: Observable<Event> = combineLatest([this.#eventId$, this.#scheduleComponent.schedule$]).pipe(
    switchMap(([eventId, events]) => {
      const event = events.find(({ id }) => id === eventId);
      return event ? of(event) : this.#scheduleService.getEvent(eventId);
    }),
    tap(item => this.#title.setTitle(`Тренировка ${this.#humanizeDatePipe.transform(item.date, 'd MMMM')} - VolleyBox`)),
    shareReplay(1)
  );
  readonly members$ = this.#eventId$.pipe(switchMap(id => this.#scheduleService.getEventMembers(id)), shareReplay(1));
  readonly user$ = inject(UserService).user$;
  readonly placeImages = [
    '/nika3-scaled.jpg',
    '/WhatsApp Image 2024-01-26 at 14.32.50 (1).jpeg',
    '/03b17e9067d550faedbc5bba500b8ba07eb70b5e.jpeg',
    '/nika2-scaled.jpg',
    '/photo_2023-04-28_22-40-06.jpg'
  ];
  isWatch = false;

  share() {
    return navigator?.share({ url: window.location.toString() });
  }

  scrollToTab(parent: HTMLElement, child: HTMLElement) {
    const startTime: number = performance.now();
    const start = parent.scrollTop;
    const destination = child.getBoundingClientRect().y;

    const step = () => {
      const progress = Math.min((performance.now() - startTime) / 300, 1);
      parent.scrollTo({ top: start + destination * progress });

      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  signIn(event: Event) {
    this.#scheduleComponent.signIn(event).pipe(
      withLatestFrom(this.user$.pipe(filter(Boolean)), this.members$)
    ).subscribe(([, user, members]) => members.push(user));
  }

  signOut(event: Event) {
    this.#scheduleComponent.signOut(event).pipe(
      withLatestFrom(this.user$.pipe(filter(Boolean)), this.members$),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe(([, user, members]) => members.splice(members.findIndex(({ id }) => id === user.id), 1));
  }

  coachSubstitution({ id, substitutionId, warning }: Event) {
    this.#dialog.open(EventModalSubstitutionComponent, { data: { substitutionId, ...warning } }).afterClosed().pipe(
      filter(Boolean),
      switchMap((data: EventCoachSubstitutionRequest) => this.#scheduleService.coachSubstitution(id, data).pipe(
        withLatestFrom(this.event$, this.#scheduleComponent.schedule$, this.#entityService.coaches$),
        tap(([, event, schedule, coaches]) => {
          const scheduleEvent = schedule.find(e => e.id === event.id)!;
          const substitution = coaches.find(c => c.id === data.substitutionId);
          scheduleEvent.substitution = event.substitution = substitution;
          scheduleEvent.warning = event.warning = {
            title: 'Замена тренера',
            description: data.description
          };
        }),
        takeUntilDestroyed(this.#destroyRef)
      ))
    ).subscribe();
  }

  cancelEvent({ id, warning }: Event) {
    this.#dialog.open(EventModalCancelComponent, { data: warning }).afterClosed().pipe(
      filter(Boolean),
      switchMap((data: EventCancelRequest) => this.#scheduleService.cancelEvent(id, data).pipe(
        withLatestFrom(this.event$),
        tap(([, event]) => {
          event.warning = { title: 'Тренировка отменена', description: data.description };
          event.canceled = true;
        })
      )),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }

  restoreEvent({ id }: Event) {
    this.#scheduleService.restoreEvent(id).pipe(
      withLatestFrom(this.event$, this.members$),
      tap(([, event, members]) => {
        delete event.warning;
        delete event.canceled;
        // event.membersIds.splice(0, event.membersIds.length);
        event.membersIds = [];
        members.splice(0, members.length);
      }),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }

  addBolt({ id }: Event) {
    this.#scheduleService.addBolt(id).pipe(
      withLatestFrom(this.event$),
      tap(([, event]) => event.isPopular = true),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }

  removeBolt({ id }: Event) {
    this.#scheduleService.removeBolt(id).pipe(
      withLatestFrom(this.event$),
      tap(([, event]) => event.isPopular = false),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }
}
