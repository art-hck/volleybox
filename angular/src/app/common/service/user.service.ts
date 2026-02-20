import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { filter, map, merge, Observable, of, shareReplay, Subject, switchMap, withLatestFrom } from 'rxjs';
import { USE_GLOBAL_HTTP_RETRY } from "../token/use-global-http-retry.context-token";
import { Me, User } from '@nest/src/user/model/user';
import { UserSubscription } from '@nest/src/subscription/model/user-subscription';
import { AuthService } from './auth.service';
import { Event } from '@nest/src/schedule/model/event';
import { EntityService } from './entity.service';
import { UserPatch } from '@nest/src/user/model/user-patch';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  readonly #authService = inject(AuthService);
  readonly #entityService = inject(EntityService);
  readonly #skipGlobalHttpRetryContext = { context: new HttpContext().set(USE_GLOBAL_HTTP_RETRY, false) };
  readonly #http = inject(HttpClient);
  readonly user$ = this.#authService.isSignedIn$.pipe(switchMap(isSigned => isSigned ? this.getUser() : of(null)), shareReplay(1));
  readonly userInfoRefresh$ = new Subject<void>();

  readonly #userInfo$ = merge(this.user$.pipe(filter(Boolean)), this.userInfoRefresh$).pipe(switchMap(() => this.getUserInfo()), shareReplay(1));
  readonly userEvents$ = this.#userInfo$.pipe(map(({ events }) => events), this.#entityService.map);
  readonly userSubscriptions$ = this.#userInfo$.pipe(map(({ subscriptions }) => subscriptions));


  getUser(): Observable<Me> {
    return this.#http.get<User>('api/user', { ...this.#skipGlobalHttpRetryContext, withCredentials: true });
  }

  updateUser(payload: UserPatch): Observable<User> {
    return this.#http.patch<void>(`api/user`, payload, { ...this.#skipGlobalHttpRetryContext, withCredentials: true }).pipe(
      withLatestFrom(this.user$.pipe(filter(Boolean))),
      map(([, user]) => Object.assign(user, payload))
    );

  }

  getUserInfo(): Observable<{ subscriptions: UserSubscription[], events: Event[] }> {
    return this.#http.get<{ subscriptions: UserSubscription[], events: Event[] }>(`api/user/info`, { withCredentials: true });
  }

  getUserById(id: User['id']): Observable<User> {
    return this.#http.get<User>(`api/user/${id}`, this.#skipGlobalHttpRetryContext);
  }
}
