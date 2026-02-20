import { afterNextRender, DestroyRef, inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { RenewBody, SendCodeBody, SignInBody } from '@nest/src/auth/model/http-requests';
import { delayWhen, filter, map, Observable, Subject, tap } from 'rxjs';
import { Code } from '@nest/src/auth/model/code';
import { LocalstorageService } from './localstorage.service';
import { jwtDecode } from 'jwt-decode';
import { isPast } from 'date-fns';
import { USE_GLOBAL_HTTP_RETRY } from "../token/use-global-http-retry.context-token";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WsService } from './ws.service';
import { NotificationService } from './notification.service';
import { Tokens } from '../model/tokens';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  readonly #skipGlobalHttpRetryContext = { context: new HttpContext().set(USE_GLOBAL_HTTP_RETRY, false) };
  readonly #http = inject(HttpClient);
  readonly #ws = inject(WsService);
  readonly #storage = inject(LocalstorageService);
  readonly #notificationService = inject(NotificationService);
  readonly #destroyRef = inject(DestroyRef);
  readonly #token$ = this.#storage.listen('token');

  readonly isSignedIn$ = this.#token$.pipe(map(Boolean));
  readonly cancelAuth$ = new Subject<void>();

  constructor() {
    afterNextRender(() => {
      this.#token$.pipe(
        tap(() => this.#ws.disconnect()),
        filter(Boolean),
        delayWhen(() => this.#notificationService.getNotifications()),
        takeUntilDestroyed(this.#destroyRef)
      ).subscribe(token => this.#ws.connect(token));
    });
  }

  sendCode(body: SendCodeBody): Observable<Code> {
    return this.#http.post<Code>('api/auth/sendCode', body, this.#skipGlobalHttpRetryContext);
  }

  signIn(body: SignInBody): Observable<Tokens> {
    return this.#http.post<Tokens>('api/auth/signIn', body, this.#skipGlobalHttpRetryContext).pipe(
      tap(({ token, refresh_token }) => this.#saveTokens(token, refresh_token))
    );
  }

  renew(body: RenewBody): Observable<Tokens> {
    return this.#http.post<Tokens>('api/auth/renew', body, this.#skipGlobalHttpRetryContext).pipe(
      tap(({ token, refresh_token }) => this.#saveTokens(token, refresh_token)),
    );
  }

  isExpired(token: string): boolean {
    return isPast((jwtDecode(token).exp ?? 0) * 1000);
  }

  signOut(): void {
    this.#clearTokens();
  }

  getTokens(): { [P in keyof Tokens]: Tokens[P] | null; } {
    const token = this.#storage.getItem('token');
    const refresh_token = this.#storage.getItem('refresh_token');
    return { token, refresh_token };
  }

  #saveTokens(token: string, refresh_token: string): void {
    this.#storage.setItem('token', token);
    this.#storage.setItem('refresh_token', refresh_token);
  }

  #clearTokens(): void {
    this.#storage.removeItem('token');
    this.#storage.removeItem('refresh_token');
  }
}
