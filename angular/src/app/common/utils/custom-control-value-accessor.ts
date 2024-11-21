import { ControlValueAccessor } from '@angular/forms';

export abstract class CustomControlValueAccessor<T = any> implements ControlValueAccessor {
  onTouched?: () => void;
  onChange?: (value: T) => void;

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  abstract writeValue(val: T | null): void;
}
