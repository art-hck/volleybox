import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { concatMap, debounceTime, delay, interval, map, merge, NEVER, of, startWith, Subject, switchMap, take, timer } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class LoadingBarService {
  readonly platformId = inject(PLATFORM_ID);
  readonly #initialValue = 70;
  #value = this.#initialValue;
  readonly stop$ = new Subject<void>();
  readonly start$ = new Subject<void>();
  readonly value$ = isPlatformBrowser(this.platformId) ? merge(this.start$.pipe(map(() => true)), this.stop$.pipe(map(() => false))).pipe(
    debounceTime(300),
    switchMap(v => {
      if (v) {
        this.#value = this.#initialValue;
        return this.#randomInterval(0, 500).pipe(map(() => {
          const increment = (100 - this.#value) * 0.2;
          this.#value += increment;
          return this.#value;
        }));
      } else {
        if (this.#value === this.#initialValue) return NEVER;
        this.#value = this.#initialValue;
        return timer(0, 500).pipe(
          take(2),
          map(i => i === 0 ? 100 : 0)
        );
      }
    }),
    startWith(0)
  ) : NEVER;

  readonly #randomInterval = (min: number, max: number, count = Infinity) => interval(0).pipe(
    take(count),
    concatMap(i => of(i).pipe(delay(Math.floor(Math.random() * (max - min + 1) + min)))),
  );
}
