import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CustomControlValueAccessor } from '../utils/custom-control-value-accessor';

@Directive({
  selector: 'input[appInputNumber]',
  standalone: true,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: InputNumberDirective,
    multi: true,
  }]
})
export class InputNumberDirective extends CustomControlValueAccessor<number | null> {
  #el = inject<ElementRef<HTMLInputElement>>(ElementRef);

  writeValue(val: number | null) {
    this.#el.nativeElement.value = val?.toString() ?? '';
  }

  @HostListener('input', ['$event.target.value'])
  input(value: string): void {
    this.onChange?.(+value || null);
  }
}
