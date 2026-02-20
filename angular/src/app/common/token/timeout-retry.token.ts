import { InjectionToken } from '@angular/core';
import { Subject } from 'rxjs';

export const TIMEOUT_RETRY = new InjectionToken('timeoutRetry', {
  factory: () => new Subject<void>(),
});
