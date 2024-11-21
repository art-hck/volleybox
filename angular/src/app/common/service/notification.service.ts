import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Notification } from '@nest/src/notification/models/notification';
import { tap } from 'rxjs';
import { WsService } from './ws.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  readonly #http = inject(HttpClient);
  readonly #ws = inject(WsService);

  readonly notificationsSignal = signal<Notification[]>([]);
  readonly unreadNotificationsSignal = computed(() => this.notificationsSignal().filter(i => i.unread));

  constructor() {
    this.#ws.listen<Notification>('notification').subscribe(item => this.notificationsSignal.update(items => [item, ...items]));
  }

  getNotifications() {
    return this.#http.get<Notification[]>("api/notification", { withCredentials: true }).pipe(tap(items => this.notificationsSignal.set(items)));
  }

  clearNotifications() {
    this.notificationsSignal.set([]);
  }

  readNotification(id: Notification['id']) {
    this.notificationsSignal.update(items => items.map(item => item.id === id ? { ...item, unread: false } : item));
    return this.#http.post<Notification[]>(`api/notification/${id}/read`, null, { withCredentials: true });
  }
}
