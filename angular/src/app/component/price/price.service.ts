import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UserSubscription } from '@nest/src/subscription/models/user-subscription';

@Injectable({
  providedIn: 'root'
})
export class PriceService {
  readonly #http = inject(HttpClient);

  buy(id: string) {
    return this.#http.get<UserSubscription>(`api/subscription/buy/${id}`, { withCredentials: true });
  }

  list() {
    return this.#http.get<UserSubscription[]>(`api/subscription/list`, { withCredentials: true });
  }

}
