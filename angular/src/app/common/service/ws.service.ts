import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { filter, map, Observable, ReplaySubject } from 'rxjs';
import { WsPayload, WsPayloadTypes } from '@nest/src/notification/models/ws-payload';

@Injectable({
  providedIn: 'root'
})
export class WsService {
  #socket?: Socket;
  readonly #stream$ = new ReplaySubject<WsPayload>(1);

  get connected() {
    return !!this.#socket?.connected;
  }

  connect(token: string) {
    this.#socket = io(location.origin.replace(/^http/, 'ws').replace(location.port, '3000'), { auth: { token } });
    this.#socket.onAny((event, message) => this.#stream$.next({ event, message }));
    this.#socket.once("connect_error", (err) => {
      console.log(err);
      console.log(`connect_error due to ${err.message}`);
    });
  }

  disconnect() {
    this.#socket?.disconnect();
  }

  listen<T>(event: keyof WsPayloadTypes): Observable<T> {
    return this.#stream$.pipe(filter((s) => s.event === event), map(s => s.message as T));
  }
}
