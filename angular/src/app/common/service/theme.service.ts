import { computed, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { map } from 'rxjs';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';

type Theme = 'dark' | 'light';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  readonly #isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly #breakpointObserver = inject(BreakpointObserver);
  readonly #systemTheme = toSignal(this.#breakpointObserver.observe('(prefers-color-scheme: dark)').pipe(map((m) => m.matches ? 'dark' : 'light')));
  readonly #browserTheme = signal<Theme | undefined>(this.#isBrowser && localStorage.getItem('app-theme') as Theme || undefined);

  readonly isTablet$ = this.#breakpointObserver.observe('(max-width: 1600px)').pipe(map(v => v.matches));
  readonly theme = computed(() => this.#browserTheme() ?? this.#systemTheme());

  toggle() {
    this.#browserTheme.set(this.theme() !== 'dark' ? 'dark' : 'light');
    localStorage.setItem('app-theme', this.#browserTheme()!);
  }

  constructor() {
    const document = inject(DOCUMENT);
    const meta = inject(Meta);
    effect(() => {
      document.documentElement.classList.toggle('app-dark', this.theme() === 'dark');
      const primaryColor = this.#isBrowser ? getComputedStyle?.(document.documentElement).getPropertyValue('--app-toolbar-primary-background-color') : '';
      meta.updateTag({ content: primaryColor, name: 'theme-color' }, 'name=theme-color');
    });
  }
}

