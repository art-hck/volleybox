import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, viewChildren } from '@angular/core';
import { CustomControlValueAccessor } from '../../utils/custom-control-value-accessor';
import { FormBuilder, NG_VALUE_ACCESSOR, NgControl, ReactiveFormsModule } from '@angular/forms';
import { MatError, MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { JsonPipe } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AutoTabInputDirective } from '../../directive/auto-tab-input.directive';

@Component({
  selector: 'app-code-control',
  standalone: true,
  imports: [
    MatError,
    MatFormField,
    MatInput,
    ReactiveFormsModule,
    JsonPipe,
    CdkTrapFocus,
    AutoTabInputDirective
  ],
  templateUrl: './code-control.component.html',
  styleUrl: './code-control.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: CodeControlComponent, multi: true }
  ],
})
export class CodeControlComponent extends CustomControlValueAccessor {
  readonly #fb = inject(FormBuilder);
  readonly #el = inject(ElementRef);

  readonly autoTabInput = viewChildren(AutoTabInputDirective);
  readonly autoTabInputTrigger = viewChildren(AutoTabInputDirective);
  readonly form = this.#fb.nonNullable.group({
    code: this.#fb.array<string>(Array(4).fill(''))
  });
  readonly tabTrigger = (c: NgControl) => !!c.value;

  constructor() {
    super();
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(v => this.onChange?.(v.code?.join('')));
  }

  writeValue(value: string | null): void {
    this.form.controls.code.controls.forEach(c => c.reset('', { emitEvent: false }));
    this.form.patchValue({ code: value?.split("") });
    this.autoTabInput().at(Object.values(this.form.controls.code.controls).findIndex(c => !c.value))?.el.focus();
  }

  @HostListener('focusout', ['$event']) focusout(e: FocusEvent) {
    if (!this.#el.nativeElement.contains(e.relatedTarget)) {
      this.onTouched?.();
    }
  }

}
