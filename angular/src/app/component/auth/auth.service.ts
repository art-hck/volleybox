import { afterNextRender, inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { RenewBody, SendCodeBody, SignInBody } from '@nest/src/auth/models/http-requests';
import { delayWhen, map, Subject, tap } from 'rxjs';
import { Code } from '@nest/src/auth/models/code';
import { LocalstorageService } from '../../common/service/localstorage.service';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { User } from '@nest/src/user/models/user';
import { isPast } from 'date-fns';
import { USE_GLOBAL_HTTP_RETRY } from "../../common/token/use-global-http-retry.context-token";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WsService } from '../../common/service/ws.service';
import { NotificationService } from '../../common/service/notification.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  readonly #skipGlobalHttpRetryContext = { context: new HttpContext().set(USE_GLOBAL_HTTP_RETRY, false) };
  readonly #http = inject(HttpClient);
  readonly #ws = inject(WsService);
  readonly #storage = inject(LocalstorageService);
  readonly #notificationService = inject(NotificationService);
  readonly #token$ = this.#storage.listen('token').pipe(takeUntilDestroyed());

  readonly user$ = this.#storage.listen('token').pipe(map(token => token ? jwtDecode<{ user: User } & JwtPayload>(token).user : null));
  readonly isSignedIn$ = this.#storage.listen('token').pipe(map(token => !!token));
  readonly cancelAuth$ = new Subject<void>();

  constructor() {
    afterNextRender(() => {
      this.#token$.pipe(delayWhen(() => this.#notificationService.getNotifications())).subscribe(token => {
        if (token && !this.#ws.connected) this.#ws.connect(token);
        if (!token && this.#ws.connected) this.#ws.disconnect();
      });
    });
  }

  sendCode(body: SendCodeBody) {
    return this.#http.post<Code>('api/auth/sendCode', body, this.#skipGlobalHttpRetryContext);
  }

  signIn(body: SignInBody) {
    return this.#http.post<{ token: string; refresh_token: string }>('api/auth/signIn', body, this.#skipGlobalHttpRetryContext).pipe(
      tap(({ token, refresh_token }) => this.saveSign(token, refresh_token))
    );
  }

  renew(body: RenewBody) {
    return this.#http.post<{ token: string; refresh_token: string }>('api/auth/renew', body, this.#skipGlobalHttpRetryContext).pipe(
      tap(({ token, refresh_token }) => this.saveSign(token, refresh_token)),
    );
  }

  isExpired(token: string) {
    return isPast((jwtDecode(token).exp ?? 0) * 1000);
  }

  saveSign(token: string, refresh_token: string) {
    this.#storage.setItem('token', token);
    this.#storage.setItem('refresh_token', refresh_token);
  }

  signOut() {
    this.#storage.removeItem('token');
    this.#storage.removeItem('refresh_token');
  }

  getTokens() {
    const token = this.#storage.getItem('token');
    const refresh_token = this.#storage.getItem('refresh_token');
    return { token, refresh_token };
  }

  getTokenPayload() {
    const { token } = this.getTokens();
    return token && jwtDecode<{ user: User } & JwtPayload>(token) || null;
  }
}
