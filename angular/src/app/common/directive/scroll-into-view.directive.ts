import { Directive, effect, ElementRef, inject, input, output, PLATFORM_ID, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[appScrollIntoView]',
  standalone: true
})
export class ScrollIntoViewDirective {
  readonly appScrollIntoView = input<boolean>();
  readonly behavior = input<ScrollIntoViewOptions['behavior']>('instant');
  readonly scrollIntoView = output<void>();
  readonly el = inject(ElementRef<HTMLElement>);
  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));


  constructor() {
    effect(() => {
      if (this.appScrollIntoView() && this.isBrowser) {
        const scrollParent = this.#getScrollParent(this.el.nativeElement);
        const containerRect = scrollParent?.getBoundingClientRect();
        const elRect = this.el.nativeElement.getBoundingClientRect();
        if (containerRect && containerRect.height < elRect.top - containerRect.top) {
          scrollParent?.scroll({ top: elRect.top, behavior: untracked(() => this.behavior()) });
        }

        this.scrollIntoView.emit();
      }
    });
  }

  #getScrollParent(el: HTMLElement | null): HTMLElement | null {
    if (el === null) {
      return null;
    }

    if (el.scrollHeight > el.clientHeight) {
      return el;
    } else {
      return this.#getScrollParent(el.parentElement);
    }
  }
}
