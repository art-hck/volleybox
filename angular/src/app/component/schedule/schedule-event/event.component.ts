import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { shareReplay, switchMap, tap } from 'rxjs';
import { ScheduleService } from '../schedule.service';
import { Title } from '@angular/platform-browser';
import { TZDate } from '@date-fns/tz';
import { MatDialogTemplateDirective } from '../../../common/directive/mat-dialog-template.directive';
import { MatModule } from '../../../common/module/mat.module';
import { AddToDatePipe } from '../../../common/pipe/add-to-date.pipe';
import { IsFuturePipe } from '../../../common/pipe/is-future.pipe';
import { IsThisWeekPipe } from '../../../common/pipe/is-this-week.pipe';
import { IsTodayPipe } from '../../../common/pipe/diff-in-days.pipe';
import { HumanizeDatePipe } from '../../../common/pipe/humanize-date.pipe';

@Component({
  selector: 'app-event',
  standalone: true,
  imports: [CommonModule, MatModule, RouterOutlet, MatDialogTemplateDirective,  AddToDatePipe, IsFuturePipe, IsThisWeekPipe, IsTodayPipe, HumanizeDatePipe],
  providers: [DatePipe],
  templateUrl: './event.component.html',
  styleUrl: './event.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventComponent {
  readonly router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #scheduleService = inject(ScheduleService);
  readonly #title = inject(Title);
  readonly #datePipe = inject(DatePipe);

  readonly event$ = this.#route.paramMap.pipe(
    switchMap(params => this.#scheduleService.getEvent(params.get('id')!)),
    tap(item => this.#title.setTitle(
      `Тренировка ${this.#datePipe.transform(new TZDate(item.date).withTimeZone('Europe/Moscow'))} - VolleyBox`
    )),
    shareReplay(1)
  );

  share() {
    return navigator?.share({
      url: window.location.toString()
    });
  }
}
