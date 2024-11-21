import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, viewChildren } from '@angular/core';
import { FormBuilder, NgControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldControl } from '@angular/material/form-field';
import { AutoTabInputDirective } from '../../directive/auto-tab-input.directive';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PhoneControlMatFieldControl } from './phone-control.mat-field';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-phone-control',
  standalone: true,
  imports: [ReactiveFormsModule, AutoTabInputDirective, JsonPipe],
  templateUrl: './phone-control.component.html',
  styleUrl: './phone-control.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: MatFormFieldControl, useExisting: PhoneControlComponent }],
})

export class PhoneControlComponent extends PhoneControlMatFieldControl {
  readonly autoTabInput = viewChildren(AutoTabInputDirective);
  readonly #fb = inject(FormBuilder);
  readonly #el = inject(ElementRef);
  readonly form = this.#fb.group({
    area: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]],
    prefix: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]],
    line1: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    line2: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
  });
  readonly autoTabInputTrigger = (c: NgControl) => !!c.valid;

  constructor() {
    super();
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(v => {
      this.submitted = false;
      this.onChange?.(Object.values(v).join(''));
    });
  }

  onContainerClick() {
    this.autoTabInput().at(Object.values(this.form.controls).findIndex(c => c.invalid))?.el.focus();
  }

  writeValue(value: string | null): void {
    this.form.patchValue(this.#stringToPhone(value) ?? {});
  }

  setDisabledState(isDisabled: boolean) {
    this.disabled = isDisabled;
    this.form[isDisabled ? 'disable' : 'enable']();
  }

  @HostListener('paste', ['$event']) onPaste(e: ClipboardEvent) {
    e.preventDefault();
    this.form.patchValue(this.#stringToPhone(e.clipboardData?.getData('text')) ?? {});
    this.onContainerClick();
  }

  @HostListener('focusin', ['$event']) focusin() {
    if (!this.focused) {
      this.focused = true;
      this.stateChanges.next();
    }
  }

  @HostListener('focusout', ['$event']) focusout(e: FocusEvent) {
    if (this.focused && !this.#el.nativeElement.contains(e.relatedTarget)) {
      this.focused = false;
      this.stateChanges.next();
      this.onTouched?.();
    }
  }

  #stringToPhone(phone?: string | null) {
    return phone?.replace(/[\s\D]/g, '')
      .trim()
      .slice(-10)
      .match(/^(?<area>\d{0,3})(?<prefix>\d{0,3})(?<line1>\d{0,2})(?<line2>\d{0,2})$/)
      ?.groups;
  }
}
