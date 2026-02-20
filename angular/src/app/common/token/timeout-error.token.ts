import { InjectionToken } from '@angular/core';
import { Subject } from 'rxjs';

export const TIMEOUT_ERROR = new InjectionToken('timeoutError', {
  factory: () => new Subject(),
});
