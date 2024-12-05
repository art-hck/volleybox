import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Event, EventWithMembers } from '@nest/src/schedule/model/event';
import { SHOW_LOADING_BAR } from '../../common/token/show-loading-bar.context-token';
import { User } from '@nest/src/user/model/user';
import { ScheduleRequest } from '@nest/src/schedule/model/schedule-request';
import { shareReplay, tap } from 'rxjs';
import { UserService } from '../../common/service/user.service';

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  readonly #http = inject(HttpClient);
  readonly #userService = inject(UserService);
  readonly #hideLoadingBarContext = { context: new HttpContext().set(SHOW_LOADING_BAR, false) };
  readonly eventSkills$ = this.#http.get<Event['skill'][]>('api/schedule/skills').pipe(shareReplay(1));
  readonly eventPlaces$ = this.#http.get<Event['place'][]>('api/schedule/places').pipe(shareReplay(1));
  readonly eventTypes$ = this.#http.get<Event['type'][]>('api/schedule/types').pipe(shareReplay(1));
  readonly coaches$ = this.#http.get<User[]>('api/user/coaches').pipe(shareReplay(1));

  getSchedule(params: ScheduleRequest) {
    return this.#http.get<Event[]>(`api/schedule`, { params, withCredentials: true });
  }

  getEvent(id: string) {
    return this.#http.get<EventWithMembers>(`api/schedule/${id}`);
  }

  signIn(id: string) {
    return this.#http.post<void>(`api/schedule/${id}/signIn`, null, { ...this.#hideLoadingBarContext, withCredentials: true }).pipe(
      tap(() => this.#userService.userInfoRefresh$.next()),
    );
  }

  signOut(id: string) {
    return this.#http.post<void>(`api/schedule/${id}/signOut`, null, { ...this.#hideLoadingBarContext, withCredentials: true }).pipe(
      tap(() => this.#userService.userInfoRefresh$.next()),
    );
  }
}

