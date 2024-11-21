import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, filter, merge, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { appendHeaderAuthorization } from './authorization.interceptor';
import { AuthService } from '../../component/auth/auth.service';

/**
 * Если ответ на запрос с бэка 401 Unauthorized показываем форму авторизации и пробуем повторить запрос
 */
export const unauthorizedErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  return next(req).pipe(
    catchError((e: HttpErrorResponse) => {
      if (req.withCredentials && e.status === HttpStatusCode.Unauthorized) {
        router.navigate([{ outlets: { modal: ['auth'] } }]);
        return merge(
          authService.cancelAuth$.pipe(switchMap(() => throwError(() => e))),
          authService.isSignedIn$.pipe(filter(Boolean), switchMap(() => appendHeaderAuthorization(req, next, authService.getTokens().token))));
      }

      return throwError(() => e);
    })
  );
};

