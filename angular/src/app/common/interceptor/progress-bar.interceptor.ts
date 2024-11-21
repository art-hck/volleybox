import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';
import { inject } from '@angular/core';
import { LoadingBarService } from '../service/loading-bar.service';
import { SHOW_LOADING_BAR } from '../token/show-loading-bar.context-token';

export const progressBarInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SHOW_LOADING_BAR)) {
    const loadingBarService = inject(LoadingBarService);
    loadingBarService.start$.next();

    return next(req).pipe(finalize(() => loadingBarService.stop$.next()));
  } else return next(req);
};
