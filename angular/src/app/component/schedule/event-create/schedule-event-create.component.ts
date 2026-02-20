import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatModule } from '../../../common/module/mat.module';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCalendarCellClassFunction, MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { ScheduleService } from '../schedule.service';
import { EntityService } from '../../../common/service/entity.service';
import { AsyncPipe, DatePipe, NgPlural, NgPluralCase, TitleCasePipe } from '@angular/common';
import { MatRadioModule } from '@angular/material/radio';
import { MatStepperModule } from '@angular/material/stepper';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Frequency, RRule, Weekday } from 'rrule';
import { filter, map, startWith, tap } from 'rxjs';
import { add, endOfDay, isSameDay, set, startOfWeek, startOfYear } from 'date-fns';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CapitalizePipe } from '../../../common/pipe/capitalize.pipe';
import { requiredAtLeastOne } from '../../../common/utils/required-at-least-one.validator';
import { Rule } from '@nest/src/schedule/request/schedule-create.request';
import { EventTemplate } from '@nest/src/schedule/model/event-template';
import { typedFormGroup } from '../../../common/utils/typed-form-group';

@Component({
  selector: 'app-schedule-event-create',
  standalone: true,
  imports: [MatModule, ReactiveFormsModule, MatDatepickerModule, AsyncPipe, MatRadioModule, MatStepperModule, DatePipe, TitleCasePipe, NgPlural, NgPluralCase, CapitalizePipe],
  providers: [provideNativeDateAdapter()],
  templateUrl: './schedule-event-create.component.html',
  styleUrl: './schedule-event-create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScheduleEventCreateComponent {
  readonly #fb = inject(FormBuilder).nonNullable;
  readonly #data = inject(MAT_DIALOG_DATA);
  readonly entityService = inject(EntityService);
  readonly #dialogRef = inject(MatDialogRef<ScheduleEventCreateComponent>);
  showExtra = false;

  readonly templateForm = this.#fb.group(typedFormGroup<Omit<EventTemplate, 'id'>>({
    typeId: ['', Validators.required],
    skillId: ['', Validators.required],
    placeId: ['', Validators.required],
    limit: [14, Validators.required],
    duration: [120, [Validators.required, Validators.max(600)]],
    teamId: [],
    coachId: [],
    gender: [],
  }));

  readonly rruleForm = this.#fb.group(typedFormGroup<Rule & { time: string }>({
    dtstart: [this.#data.dstart, Validators.required],
    until: [],
    freq: [Frequency.WEEKLY, Validators.required],
    time: ['20:00', Validators.required],
    count: [null, Validators.max(5000)],
    byweekday: [],
    bymonth: []
  }), { validators: requiredAtLeastOne(['count', 'until']) });

  readonly scheduleService = inject(ScheduleService);
  readonly Frequency = Frequency;
  readonly weekdays = Array(7).fill('').map((_, i) => ({ key: new Weekday(i), value: add(startOfWeek(new Date()), { days: i }) }));
  readonly months = Array(12).fill('').map((_, i) => ({ key: i + 1, value: add(startOfYear(new Date()), { months: i }) }));
  readonly rruleOptionsSignal = signal<Rule | null>(null);
  readonly rruleSignal = computed<RRule | null>(() => {
    const options = this.rruleOptionsSignal();
    return options ? new RRule(options) : null;
  });

  constructor() {
    this.rruleForm.valueChanges.pipe(
      startWith(null),
      map(() => this.rruleForm.getRawValue()),
      tap((rule) => {
        this.rruleForm.controls.byweekday?.[rule.freq === Frequency.WEEKLY ? 'enable' : 'disable']({ emitEvent: false });
        this.rruleForm.controls.bymonth?.[rule.freq === Frequency.MONTHLY ? 'enable' : 'disable']({ emitEvent: false });
      }),
      filter(() => this.rruleForm.valid),
      takeUntilDestroyed()
    ).subscribe(({ time, ...rule }) => {
      const [hours, minutes] = time.split(':').map(Number);
      rule.dtstart = set(rule.dtstart, { hours, minutes });
      rule.until = rule.until ? endOfDay(rule.until) : rule.until;
      this.rruleOptionsSignal.set(rule);
    });

    this.entityService.eventTypes$.pipe(takeUntilDestroyed()).subscribe(t => {
      this.templateForm.patchValue({ typeId: t[0].id }, { emitEvent: false });
    });
  }

  highlightRules: MatCalendarCellClassFunction<Date> = (date) => {
    if (this.rruleSignal()?.all().some(v => isSameDay(v, date))) {
      return 'tomorrow';
    }
    return {};
  };

  submit() {
    this.rruleForm.markAllAsTouched();
    this.templateForm.markAllAsTouched();
    if (this.rruleForm.invalid || this.templateForm.invalid) return;

    this.scheduleService.createSchedule({
      template: this.templateForm.getRawValue(),
      rule: this.rruleOptionsSignal()!
    }).subscribe(() => this.#dialogRef.close(true));
  }
}
