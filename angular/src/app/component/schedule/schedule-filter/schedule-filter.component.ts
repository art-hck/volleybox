import { ChangeDetectionStrategy, Component, EventEmitter, inject, input, Input, output, Output } from '@angular/core';
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { ScheduleFilterService } from './schedule-filter.service';
import { combineLatest, filter, map, shareReplay, startWith } from 'rxjs';
import { ScrollIntoViewDirective } from '../../../common/directive/scroll-into-view.directive';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CheckboxGroupControlComponent } from '../../../common/component/checkbox-group-control/checkbox-group-control.component';
import { ScheduleComponent } from '../schedule.component';
import { filterSchedule } from '../operator/filter-schedule.operator';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatModule } from '../../../common/module/mat.module';

@Component({
  selector: 'app-schedule-filter',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, MatModule, ScrollIntoViewDirective, ReactiveFormsModule, CheckboxGroupControlComponent],
  templateUrl: './schedule-filter.component.html',
  styleUrl: './schedule-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScheduleFilterComponent {
  readonly liveFilter = input.required<boolean>();
  readonly changes = output<void>();
  readonly filterService = inject(ScheduleFilterService);
  readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    type: [[] as string[]],
    coach: [[] as string[]],
    level: [[] as string[]],
    place: [[] as string[]],
  });

  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly #schedule$ = inject(ScheduleComponent).schedule$;
  readonly #formChanges$ = this.form.valueChanges.pipe(startWith(this.form.value), shareReplay(1));

  readonly filterFormParamsLength$ = this.#formChanges$
    .pipe(map(() => Object.values(this.form.value).filter(value => !!value?.length).length), shareReplay(1));

  readonly preFilteredSchedule$ = combineLatest([this.#schedule$, this.#formChanges$]).pipe(filterSchedule);

  skipFilterSync = false;

  constructor() {
    this.#route.queryParams.pipe(takeUntilDestroyed()).subscribe(params => {
      this.#runOutsideFilterSync(() => {
        this.form.reset(undefined, { emitEvent: false, onlySelf: true });
        this.form.patchValue(params);
      });
    });

    this.form.valueChanges.pipe(
      filter(() => this.liveFilter()),
      takeUntilDestroyed()
    ).subscribe((queryParams) => {
      this.#runOutsideFilterSync(() => {
        this.#router.navigate([], { queryParams, queryParamsHandling: "merge" });
      });
    });
  }

  submit() {
    this.#router.navigate([{ outlets: { sidebar: null } }], {
      queryParams: this.form.value,
      replaceUrl: true,
      queryParamsHandling: 'merge'
    });

    if (!this.liveFilter()) {
      this.changes.emit();
    }
  }

  reset() {
    this.#router.navigate([{ outlets: { sidebar: null } }], {
      queryParams: Object.keys(this.form.value).reduce((acc, k) => ({ ...acc, [k]: null }), {}),
      replaceUrl: true,
      queryParamsHandling: 'merge'
    });

    if (!this.liveFilter()) {
      this.changes.emit();
    }
  }

  #runOutsideFilterSync(fn: () => void) {
    if (!this.skipFilterSync) {
      this.skipFilterSync = true;
      fn();
      this.skipFilterSync = false;
    }
  }
}
