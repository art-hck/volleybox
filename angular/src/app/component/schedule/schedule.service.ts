import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Event } from '@nest/src/schedule/models/event';
import { SHOW_LOADING_BAR } from '../../common/token/show-loading-bar.context-token';
import { User } from '@nest/src/user/models/user';
import { ScheduleRequestTdo } from '@nest/src/schedule/dto/schedule-request-tdo';

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  readonly #http = inject(HttpClient);
  readonly #hideLoadingBarContext = { context: new HttpContext().set(SHOW_LOADING_BAR, false) };

  getSchedule(params: ScheduleRequestTdo) {
    return this.#http.get<Event[]>(`api/schedule`, { params, withCredentials: true });
  }

  getEvent(id: string) {
    return this.#http.get<Event>(`api/schedule/${id}`);
  }

  signIn(id: string) {
    return this.#http.post<void>(`api/schedule/${id}/signIn`, null, { ...this.#hideLoadingBarContext, withCredentials: true });
  }

  signOut(id: string) {
    return this.#http.post<void>(`api/schedule/${id}/signOut`, null, { ...this.#hideLoadingBarContext, withCredentials: true });
  }

  getEventLevels() {
    return this.#http.get<Event['level'][]>('api/schedule/levels');
  }

  getEventPlaces() {
    return this.#http.get<Event['place'][]>('api/schedule/places');
  }

  getEventTypes() {
    return this.#http.get<Event['type'][]>('api/schedule/types');
  }

  getCoaches() {
    return this.#http.get<User[]>('api/user/coaches');
  }

}

