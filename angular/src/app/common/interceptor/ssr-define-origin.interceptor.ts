import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const ssrDefineOriginInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req.clone({ url: environment.origin + '/' + req.url }));
};
