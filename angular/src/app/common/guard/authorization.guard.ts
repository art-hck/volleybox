import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../service/auth.service';
import { isPlatformBrowser } from '@angular/common';

export const authorizationGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const { token, refresh_token } = authService.getTokens();

  if (token && refresh_token && authService.isExpired(token)) {
    return authService.renew({ refresh_token }).pipe(map(() => true), catchError(() => {
      authService.signOut();
      return of(false);
    }));
  }

  if (!token || authService.isExpired(token)) {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      router.navigate(['', { outlets: { modal: ['auth'] } }]);
    }
    return false;
  }

  return true;

};
