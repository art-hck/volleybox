import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { AuthService } from '../component/auth/auth.service';
import { isPlatformBrowser } from '@angular/common';

export const appGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const { token } = authService.getTokens();

  if (isPlatformBrowser(inject(PLATFORM_ID))) {
    router.navigate([token ? 'schedule' : 'landing'], { replaceUrl: true });
  }

  return true;
};
