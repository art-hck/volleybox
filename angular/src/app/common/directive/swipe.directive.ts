import { Directive, HostListener, output } from '@angular/core';

type SwipeDirections = 'left' | 'right' | 'bottom' | 'top' | null;

@Directive({
  selector: '[appSwipe]',
  standalone: true
})
export class SwipeDirective {
  #startTime = 0;
  #startX = 0;
  #startY = 0;
  #swipe: SwipeDirections = null;
  #emitOnScrollEnd = false;
  readonly appSwipe = output<SwipeDirections>();

  @HostListener('scrollend')
  scrollend() {
    if (this.#emitOnScrollEnd) {
      this.appSwipe.emit(this.#swipe);
    }
    this.#emitOnScrollEnd = false;
  }

  @HostListener('touchend')
  touchendEvent() {
    if (this.#swipe) {
      this.appSwipe.emit(this.#swipe);
      this.#swipe = null;
    } else {
      this.#emitOnScrollEnd = true;
    }
  }


  @HostListener('touchstart', ['$event'])
  touchstart(e: TouchEvent) {
    this.#startTime = performance.now();
    this.#startX = e.touches.item(0)!.pageX;
    this.#startY = e.touches.item(0)!.pageY;
  }

  @HostListener('touchmove', ['$event'])
  touchmove(e: TouchEvent) {
    const speed = 0.17; // Если скорость >170px/s
    const duration = 180; // общее время касания <180ms значит это swipe
    const deltaTime = performance.now() - this.#startTime; // Время с начала касания экрана
    const deltaX = this.#startX - e.touches.item(0)!.pageX; // Расстояние проведенное тачем в px
    const deltaY = this.#startY - e.touches.item(0)!.pageY; // Расстояние проведенное тачем в px
    const isSwipe = (Math.abs(deltaX) / deltaTime > speed) && Math.abs(deltaX) > Math.abs(deltaY) && deltaTime < duration;
    this.#swipe = isSwipe ? deltaX > 0 ? 'right' : 'left' : null;
    if (isSwipe) e.preventDefault(); // Блокируем скролл
  }
}
