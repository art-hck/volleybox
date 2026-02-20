import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { subDays } from 'date-fns';

@Injectable({
  providedIn: 'root',
})
export class CookieService {
  readonly #platformId = inject(PLATFORM_ID);

  setCookie(name: string, value: string, expires: Date) {
    if (isPlatformBrowser(this.#platformId)) {
      document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/`;
    }
  }

  getCookie(name: string): string | null {
    if (isPlatformBrowser(this.#platformId)) {
      const cookies = document.cookie.split('; ');
      const cookie = cookies.find((c) => c.startsWith(name + '='));
      return cookie ? cookie.split('=')[1] : null;
    } else return null;
  }

  deleteCookie(name: string) {
    if (isPlatformBrowser(this.#platformId)) {
      this.setCookie(name, '', subDays(new Date(), 1));
    }
  }
}
