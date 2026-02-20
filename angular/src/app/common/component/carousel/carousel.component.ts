import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, viewChild, viewChildren } from '@angular/core';
import { MatModule } from '../../module/mat.module';
import { SwipeDirective } from '../../directive/swipe.directive';


@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [MatModule, SwipeDirective],
  templateUrl: './carousel.component.html',
  styleUrl: './carousel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CarouselComponent {
  readonly backdropClick = output();
  readonly content = input.required<string[]>();
  readonly carousel = viewChild.required<ElementRef<HTMLElement>>('carousel');
  readonly imageEls = viewChildren<ElementRef<HTMLElement>>('image');
  readonly #el = inject(ElementRef<HTMLElement>);
  currentIndex = 0;
  listenScroll = true;

  scrollTo(index?: number) {
    if (index && (this.currentIndex === index || index < 0 || index >= this.imageEls().length)) return;
    this.currentIndex = index ?? this.#getClosest();
    const elRect = this.imageEls().at(this.currentIndex)?.nativeElement.getBoundingClientRect();
    const parentRect = this.carousel().nativeElement.getBoundingClientRect();
    if (elRect) this.#accelerateScroll(this.carousel().nativeElement, elRect.x - parentRect.x);
  }

  setBackdropOpacity(scrollTop: number) {
    const el = this.#el.nativeElement;
    const maxOpacity = 0.7;
    const opacity = Math.min((scrollTop / (el.offsetHeight / 3)) * maxOpacity, maxOpacity);
    el.style.setProperty('--carousel-backdrop-opacity', `${opacity}`);
    el.style.setProperty('--carousel-backdrop-pointer-events', opacity > 0.1 ? 'auto' : 'none');
  }

  #accelerateScroll(el: HTMLElement, destination: number) {
    const start = el.scrollLeft;
    const startTime: number = performance.now();
    const easeOutQuint = (x: number): number => 1 - Math.pow(1 - x, 5);
    const frame = () => {
      const progress = performance.now() - startTime;
      const percentage = Math.min(progress / 350, 1);
      const easedProgress = easeOutQuint(percentage);
      this.listenScroll = false;

      el.scrollTo({ left: start + destination * easedProgress });

      if (percentage < 1) requestAnimationFrame(frame);
      else this.listenScroll = true;
    };

    requestAnimationFrame(frame);
  }

  #getClosest() {
    const closestIndex = (arr: number[], x: number) => arr.reduce((a, b, i) => Math.abs(arr[a] - x) < Math.abs(b - x) ? a : i, 0);
    const parentRect = this.carousel().nativeElement.getBoundingClientRect();
    const offsets = this.imageEls().map(e => Math.abs(e.nativeElement.getBoundingClientRect().x));
    return closestIndex(offsets, parentRect.x);
  }
}
