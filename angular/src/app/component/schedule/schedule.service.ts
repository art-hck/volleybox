import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Event as EventNest } from '@nest/src/schedule/model/event';
import { SHOW_LOADING_BAR } from '../../common/token/show-loading-bar.context-token';
import { ScheduleRequest } from '@nest/src/schedule/request/schedule.request';
import { map, tap } from 'rxjs';
import { UserService } from '../../common/service/user.service';
import { EntityService } from '../../common/service/entity.service';
import { EventCancelRequest } from '@nest/src/schedule/request/event-cancel.request';
import { EventCoachSubstitutionRequest } from '@nest/src/schedule/request/event-coach-substitution.request';
import { User } from '@nest/src/user/model/user';
import { Event } from '../../common/model/event';
import { ScheduleCreateRequest } from '@nest/src/schedule/request/schedule-create.request';

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  readonly #http = inject(HttpClient);
  readonly #userService = inject(UserService);
  readonly #entityService = inject(EntityService);
  readonly #hideLoadingBarContext = { context: new HttpContext().set(SHOW_LOADING_BAR, false) };

  getSchedule(params: ScheduleRequest) {
    return this.#http.get<EventNest[]>(`api/schedule`, { params, withCredentials: true }).pipe(this.#entityService.map);
  }

  createSchedule(body: ScheduleCreateRequest) {
    return this.#http.put(`api/schedule`, body, { withCredentials: true });
  }

  getEventMembers(id: Event['id']) {
    return this.#http.get<User[]>(`api/schedule/${id}/members`);
  }

  getEvent(id: Event['id']) {
    return this.#http.get<Event>(`api/schedule/${id}`, { withCredentials: true }).pipe(map(e => [e]), this.#entityService.map, map(([e]) => e));
  }

  restoreEvent(id: Event['id']) {
    return this.#http.post<void>(`api/schedule/${id}/restore`, null, { withCredentials: true });
  }

  addBolt(id: Event['id']) {
    return this.#http.put<void>(`api/schedule/${id}/bolt`, null, { withCredentials: true });
  }

  removeBolt(id: Event['id']) {
    return this.#http.delete<void>(`api/schedule/${id}/bolt`, { withCredentials: true });
  }

  cancelEvent(id: Event['id'], body: EventCancelRequest) {
    return this.#http.delete<void>(`api/schedule/${id}`, { body, withCredentials: true });
  }

  coachSubstitution(id: Event['id'], body: EventCoachSubstitutionRequest) {
    return this.#http.post<void>(`api/schedule/${id}/substitution`, body, { withCredentials: true });
  }

  signIn(id: string) {
    return this.#http.put<void>(`api/schedule/${id}/sign`, null, { ...this.#hideLoadingBarContext, withCredentials: true }).pipe(
      tap(() => this.#userService.userInfoRefresh$.next()),
    );
  }

  signOut(id: string) {
    return this.#http.delete<void>(`api/schedule/${id}/sign`, { ...this.#hideLoadingBarContext, withCredentials: true }).pipe(
      tap(() => this.#userService.userInfoRefresh$.next()),
    );
  }
}

