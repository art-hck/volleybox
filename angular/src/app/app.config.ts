import { ApplicationConfig, isDevMode, LOCALE_ID, provideZoneChangeDetection, } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { DATE_PIPE_DEFAULT_OPTIONS, registerLocaleData } from '@angular/common';
import localeRu from '@angular/common/locales/ru';
import { provideHttpClient, withFetch, withInterceptors, } from '@angular/common/http';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { provideServiceWorker } from '@angular/service-worker';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { setDefaultOptions } from 'date-fns';
import { progressBarInterceptor } from './common/interceptor/progress-bar.interceptor';
import { ssrDefineOriginInterceptor } from './common/interceptor/ssr-define-origin.interceptor';
import { connectionErrorInterceptor } from './common/interceptor/connection-error.interceptor';
import { unauthorizedErrorInterceptor } from './common/interceptor/unauthorized-error.interceptor';
import { authorizationInterceptor } from './common/interceptor/authorization.interceptor';
import { ru } from 'date-fns/locale';
import { MAT_DIALOG_DEFAULT_OPTIONS } from '@angular/material/dialog';

registerLocaleData(localeRu);
setDefaultOptions({
  weekStartsOn: 1,
  locale: ru,
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(),
    provideAnimationsAsync(),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        ssrDefineOriginInterceptor,
        connectionErrorInterceptor,
        progressBarInterceptor,
        authorizationInterceptor,
        unauthorizedErrorInterceptor,
      ]),
    ),
    { provide: MAT_DATE_LOCALE, useValue: 'ru-RU' },
    {
      provide: MAT_DIALOG_DEFAULT_OPTIONS,
      useValue: { autoFocus: false, restoreFocus: false },
    },
    { provide: LOCALE_ID, useValue: 'ru' },
    { provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { timezone: '+0300' } },
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
