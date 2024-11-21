import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../../component/auth/auth.service';
import { of, switchMap } from 'rxjs';

/**
 * При отправке запроса с withCredentials = true добавляет в заголовок токен.
 * При необходимости предварительно делает renew.
 */
export const authorizationInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  const { token, refresh_token } = authService.getTokens();

  if (req.withCredentials && token) {
    return (authService.isExpired(token) && refresh_token ? authService.renew({ refresh_token }) : of({ token, refresh_token }))
      .pipe(switchMap(({ token }) => appendHeaderAuthorization(req, next, token)));
  }

  return next(req);
};


export function appendHeaderAuthorization(req: HttpRequest<unknown>, next: HttpHandlerFn, token: string | null) {
  return next(req.clone({ headers: req.headers.append('Authorization', `Bearer ${token}`) }));
}
