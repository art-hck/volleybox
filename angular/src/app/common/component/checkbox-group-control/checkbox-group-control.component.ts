import { AfterContentInit, ChangeDetectionStrategy, Component, ContentChildren, DestroyRef, inject, input, model, QueryList } from '@angular/core';
import { FormBuilder, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { MatCheckbox } from '@angular/material/checkbox';
import { delayWhen, merge, ReplaySubject, skip, startWith, switchMap, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CustomControlValueAccessor } from '../../utils/custom-control-value-accessor';


@Component({
  selector: 'app-checkbox-group-control',
  standalone: true,
  imports: [
    MatCheckbox,
    ReactiveFormsModule
  ],
  template: '<ng-content/>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    [{ provide: NG_VALUE_ACCESSOR, multi: true, useExisting: CheckboxGroupControlComponent }],
  ]
})
export class CheckboxGroupControlComponent<T> extends CustomControlValueAccessor<T[]> implements AfterContentInit {
  readonly disabled = model<boolean>(false);
  //@TODO!!!!
  // readonly matCheckboxes = contentChildren(MatCheckbox, {descendants: true});
  @ContentChildren(MatCheckbox, { descendants: true }) matCheckboxes!: QueryList<MatCheckbox>;
  readonly formControl = inject(FormBuilder).nonNullable.control<T[]>([]);
  readonly #destroyRef = inject(DestroyRef);

  readonly afterContentInit$ = new ReplaySubject<void>(1);
  emitOnChange = true;

  ngAfterContentInit() {
    this.afterContentInit$.next();
    this.matCheckboxes.changes.pipe(
      startWith(this.matCheckboxes),
      switchMap(() => merge(...this.matCheckboxes.map(({ change }) => change))),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe(e => {
      const value = e.checked ? [...this.formControl.value, e.source.value as T] : this.formControl.value.filter(item => item !== e.source.value);
      this.formControl.setValue(value);
    });
  }

  constructor() {
    super();
    this.formControl.valueChanges.pipe(
      delayWhen(() => this.afterContentInit$),
      tap(values => this.matCheckboxes.forEach(item => item.checked = values.includes(item.value as T))),
      skip(1),
      takeUntilDestroyed()
    ).subscribe(v => this.emitOnChange && this.onChange?.(v));
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  writeValue(value: T[] | null): void {
    this.emitOnChange = false; // Для избежания цикличной перезаписи, когда параметр приходит извне через writeValue
    this.formControl.setValue(value ? (Array.isArray(value) ? value : [value]) : []);
    this.emitOnChange = true;
  }
}
