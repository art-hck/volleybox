import { inject, Injectable } from '@angular/core';
import { io } from 'socket.io-client';
import { filter, map, Observable, ReplaySubject } from 'rxjs';
import { WsPayload } from '@nest/src/notification/model/ws-payload';
import { DOCUMENT } from '@angular/common';

interface Incoming<K extends keyof WsPayload = keyof WsPayload> {
  event: K;
  message: WsPayload[K];
}

@Injectable({
  providedIn: 'root'
})
export class WsService {
  readonly #socket = io(inject(DOCUMENT).location.origin.replace(/^http/, 'ws'), { path: '/ws', autoConnect: false });
  readonly #incoming$ = new ReplaySubject<Incoming>(1);

  constructor() {
    this.#socket.onAny((event, message) => this.#incoming$.next({ event, message }));
  }

  connect(token: string): void {
    this.#socket.auth = { token };
    this.#socket.connect();
  }

  disconnect(): void {
    this.#socket.disconnect();
  }

  listen<T extends keyof WsPayload>(event: T): Observable<WsPayload[T]> {
    return this.#incoming$.pipe(
      filter((incoming): incoming is Incoming<T> => incoming.event === event),
      map(incoming => incoming.message)
    );
  }
}
