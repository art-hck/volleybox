import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UserSubscription } from '@nest/src/subscription/model/user-subscription';
import { shareReplay, tap } from 'rxjs';
import { UserService } from './user.service';
import { Subscription } from '@nest/src/subscription/model/subscription';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  readonly #http = inject(HttpClient);
  readonly #userService = inject(UserService);
  readonly subscriptions$ = this.#http.get<Subscription[]>(`api/subscription`).pipe(shareReplay(1));

  buy(id: string) {
    return this.#http.get<UserSubscription>(`api/subscription/buy/${id}`, { withCredentials: true })
      .pipe(tap(() => this.#userService.userInfoRefresh$.next()));
  }

  freeze(id: string) {
    return this.#http.get<UserSubscription>(`api/subscription/freeze/${id}`, { withCredentials: true })
      .pipe(tap(() => this.#userService.userInfoRefresh$.next()));
  }
}
