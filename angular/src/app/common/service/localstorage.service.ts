import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { filter, fromEvent, map, merge, NEVER, shareReplay, startWith, Subject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class LocalstorageService {
  readonly #platformId = inject(PLATFORM_ID);
  readonly #siblingsTabStorageChange$ = isPlatformBrowser(this.#platformId) ? fromEvent<StorageEvent>(window, 'storage') : NEVER;
  readonly #storageChangeSubject$ = new Subject<StorageEvent>();

  listen(key: string) {
    return merge(this.#siblingsTabStorageChange$, this.#storageChangeSubject$).pipe(
      filter(e => e.key === key),
      map(e => e.newValue),
      startWith(this.getItem(key)),
      shareReplay(1)
    );
  }

  getItem(key: string) {
    return isPlatformBrowser(this.#platformId) ? localStorage.getItem(key) : null;
  }

  setItem(key: string, newValue: string) {
    if (isPlatformBrowser(this.#platformId)) {
      const oldValue = localStorage.getItem(key);
      localStorage.setItem(key, newValue);
      this.#storageChangeSubject$.next(new StorageEvent('storage', { key, oldValue, newValue }));
    }
  }

  removeItem(key: string) {
    if (isPlatformBrowser(this.#platformId)) {
      const oldValue = localStorage.getItem(key);
      localStorage.removeItem(key);
      this.#storageChangeSubject$.next(new StorageEvent('storage', { key, oldValue, newValue: null }));
    }
  }
}
