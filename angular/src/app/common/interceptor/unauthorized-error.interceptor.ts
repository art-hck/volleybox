import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { catchError, filter, merge, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { appendHeaderAuthorization } from './authorization.interceptor';
import { AuthService } from '../service/auth.service';
import { isPlatformBrowser } from '@angular/common';

/**
 * Если ответ на запрос с бэка 401 Unauthorized показываем форму авторизации и пробуем повторить запрос
 */
export const unauthorizedErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const platformId = inject(PLATFORM_ID);
  return next(req).pipe(
    catchError((e: HttpErrorResponse) => {
      if (req.withCredentials && e.status === HttpStatusCode.Unauthorized && isPlatformBrowser(platformId)) {
        router.navigate(['', { outlets: { modal: ['auth'] } }]);
        return merge(
          authService.cancelAuth$.pipe(switchMap(() => throwError(() => e))),
          authService.isSignedIn$.pipe(filter(Boolean), switchMap(() => appendHeaderAuthorization(req, next, authService.getTokens().token)))
        );
      }

      return throwError(() => e);
    })
  );
};

