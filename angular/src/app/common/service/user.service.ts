import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { filter, merge, Observable, of, shareReplay, Subject, switchMap } from 'rxjs';
import { USE_GLOBAL_HTTP_RETRY } from "../token/use-global-http-retry.context-token";
import { User } from '@nest/src/user/model/user';
import { UserSubscription } from '@nest/src/subscription/model/user-subscription';
import { AuthService } from './auth.service';
import { Event } from '@nest/src/schedule/model/event';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  readonly #authService = inject(AuthService);
  readonly #skipGlobalHttpRetryContext = { context: new HttpContext().set(USE_GLOBAL_HTTP_RETRY, false) };
  readonly #http = inject(HttpClient);
  readonly user$ = this.#authService.isSignedIn$.pipe(switchMap(isSigned => isSigned ? this.getUser() : of(null)), shareReplay(1));
  readonly userInfoRefresh$ = new Subject<void>();
  readonly userInfo$ = merge(this.user$.pipe(filter(Boolean)), this.userInfoRefresh$).pipe(
    switchMap(() => this.#http.get<{ subscriptions: UserSubscription[], events: Event[] }>(`api/user/info`, { withCredentials: true })),
    shareReplay(1)
  );

  getUser(): Observable<User> {
    return this.#http.get<User>('api/user', { ...this.#skipGlobalHttpRetryContext, withCredentials: true });
  }

  getUserById(id: string): Observable<User> {
    return this.#http.get<User>(`api/user/${id}`, this.#skipGlobalHttpRetryContext);
  }
}
