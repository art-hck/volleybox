import { Directive, ElementRef, HostBinding, HostListener, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: 'input[appAutoTabInput]',
  standalone: true
})
export class AutoTabInputDirective {
  readonly el: HTMLInputElement = inject(ElementRef<HTMLInputElement>).nativeElement;
  readonly control = inject(NgControl);
  readonly siblings = input.required<readonly AutoTabInputDirective[]>();
  readonly trigger = input.required<(v: NgControl) => boolean>();

  @HostBinding('class.ng-empty') get isEmpty() {
    return !this.control.value || this.control.value.length === 0;
  }

  @HostListener('mousedown', ['$event']) mousedown(e: MouseEvent) {
    // Не даем выбрать пустые поля этим занимается onContainerClick
    if (!this.control.value) e.preventDefault();
  }

  @HostListener('click', ['$event']) click(e: MouseEvent) {
    // Перехватываем onContainerClick для того что бы можно было выбрать заполненные значения
    if (this.control.value) e.stopPropagation();
  }

  @HostListener('input') input() {
    const index = this.siblings().indexOf(this);
    if (this.trigger()(this.control)) this.siblings().at(index + 1)?.el.focus();
  }

  @HostListener('keydown', ['$event']) keydown(e: KeyboardEvent) {
    const index = this.siblings().indexOf(this);

    if (!e.ctrlKey && e.key.length === 1 && /^\D$/.test(e.key)) e.preventDefault();
    // if (!e.ctrlKey && e.key.length === 1) e.preventDefault();

    if (['Backspace', 'ArrowLeft'].includes(e.key) && this.el.selectionStart === 0 && index > 0) {
      if (e.key === 'ArrowLeft') e.preventDefault(); // Превентим двойной скачок ArrowLeft
      this.siblings().at(index - 1)?.el.focus();
    }

    if (e.key === 'ArrowRight' && this.el.selectionStart === this.el.value.length) {
      e.preventDefault();
      this.siblings().at(index + 1)?.el.focus();
    }
    //
    // if (/^\d$/.test(e.key)) {
    //   if (!this.trigger()(this.control)) {
    //     this.control.control?.setValue(this.el.value + e.key);
    //     this.control.control?.markAsDirty();
    //   }
    //   if (this.trigger()(this.control)) this.siblings().at(index + 1)?.el.focus();
    // }
  }
}
