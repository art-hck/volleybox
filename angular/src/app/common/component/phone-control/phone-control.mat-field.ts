import { CustomControlValueAccessor } from '../../utils/custom-control-value-accessor';
import { MatFormFieldControl } from '@angular/material/form-field';
import { inject } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subject } from 'rxjs';

export abstract class PhoneControlMatFieldControl extends CustomControlValueAccessor<string> implements MatFormFieldControl<string> {
  static nextId = 0;
  readonly ngControl = inject(NgControl, { self: true });
  readonly stateChanges = new Subject<void>();
  readonly id = "mat-field-phone-control" + PhoneControlMatFieldControl.nextId++;
  placeholder = '';
  value = '';
  empty = false;
  required = false;
  disabled = false;
  focused = false;
  shouldLabelFloat = true;
  submitted = false;

  get errorState() {
    return this.submitted && !!this.ngControl.invalid;
  };

  setDescribedByIds(ids: string[]) {
    return ids;
  }

  abstract onContainerClick(): void;

  protected constructor() {
    super();
    this.ngControl.valueAccessor = this;
  }
}
