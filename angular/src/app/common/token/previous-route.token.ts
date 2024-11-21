import { inject, InjectionToken } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import { filter, map, pairwise, startWith } from 'rxjs';

export const IS_INITIAL_ROUTING_TOKEN = new InjectionToken('PreviousRouteToken', {
  providedIn: 'root',
  factory: () => toSignal(inject(Router).events.pipe(
    filter(e => e instanceof NavigationStart),
    map((e) => e.url),
    startWith(false),
    pairwise(),
    map(([url]) => !url),
  ))
});
