import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { merge, retry, tap, throwError, timer } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { TIMEOUT_ERROR } from '../token/timeout-error.token';
import { TIMEOUT_RETRY } from '../token/timeout-retry.token';
import { USE_GLOBAL_HTTP_RETRY } from '../token/use-global-http-retry.context-token';

export const connectionErrorInterceptor: HttpInterceptorFn = (req, next) => {

  const timeoutError$ = inject(TIMEOUT_ERROR);
  const timeoutRetry$ = inject(TIMEOUT_RETRY);
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  if (req.context.get(USE_GLOBAL_HTTP_RETRY)) {
    return next(req).pipe(
      retry({
        delay: (e: HttpErrorResponse) => {
          if(isBrowser && e.status === 0) {
            timeoutError$.next(true);
            return merge(timeoutRetry$, timer(5000));
          }
          return throwError(() => e);
        }
      }),
      tap(() => timeoutError$.next(false)),
    );
  } else return next(req);
};


