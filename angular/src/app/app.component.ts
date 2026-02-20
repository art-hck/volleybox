import { ChangeDetectionStrategy, Component, effect, inject, PLATFORM_ID, TemplateRef, viewChild, } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { SwPush, SwUpdate } from '@angular/service-worker';
import { catchError, filter, fromEvent, map, NEVER, of, switchMap, take, tap, } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule, isPlatformBrowser, Location } from '@angular/common';
import { IS_INITIAL_ROUTING } from './common/token/previous-route.token';
import { Meta } from '@angular/platform-browser';
import { LoadingBarService } from './common/service/loading-bar.service';
import { environment } from '../environments/environment';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BeforeInstallPromptEvent } from './common/utils/before-install-prompt-event';
import { CookieService } from './common/service/cookie.service';
import { add } from 'date-fns';
import { MatModule } from './common/module/mat.module';
import { WsService } from './common/service/ws.service';
import { ToolbarComponent } from './common/component/toolbar/toolbar.component';
import { MatSidenav } from '@angular/material/sidenav';
import { OutletsService } from './common/service/outlets.service';
import { UserNamePipe } from './common/pipe/user-name.pipe';
import { SwipeDirective } from './common/directive/swipe.directive';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { NotificationService } from './common/service/notification.service';
import { UserService } from './common/service/user.service';
import metaTags from '../../public/meta.json';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MatModule, RouterModule, ToolbarComponent, SwipeDirective],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly newReleaseTpl = viewChild.required<TemplateRef<void>>('newReleaseTpl');
  readonly installAppTpl = viewChild.required<TemplateRef<void>>('installAppTpl');
  readonly leftSidebar = viewChild.required<MatSidenav>('leftSidebar');
  readonly rightSidebar = viewChild.required<MatSidenav>('rightSidebar');
  readonly snackBar = inject(MatSnackBar);
  readonly router = inject(Router);
  readonly location = inject(Location);
  readonly loadingBarService = inject(LoadingBarService);
  readonly outletsService = inject(OutletsService);
  readonly userNamePipe = new UserNamePipe();
  readonly #cookieService = inject(CookieService);
  readonly #notificationService = inject(NotificationService);

  readonly isPlatformBrowser = isPlatformBrowser;

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.#initInstallAppPrompt(); // Popover установить как приложение
      this.#initSwPush(inject(SwPush), inject(UserService)); // Инициализация push уведомлений
      this.#initSwUpdate(inject(SwUpdate)); // Popover установить как приложение
      this.#readNotifications(inject(ActivatedRoute)); // Прочесть уведомления на основе queryParam markNotificationAsRead
    }

    inject(Meta).addTags(metaTags);


    inject(WsService).listen('signToEvent').subscribe(({ user }) => {
      this.snackBar.open(`${this.userNamePipe.transform(user)} только что записался на тренировку!`, '', { duration: 2000 });
    });

    inject(IS_INITIAL_ROUTING);
    effect(() => this.outletsService.registerSidenav('right', this.rightSidebar()));
    effect(() => this.outletsService.registerSidenav('left', this.leftSidebar()));
  }

  #readNotifications(route: ActivatedRoute): void {
    route.queryParamMap.pipe(
      map((param) => param.get('markNotificationAsRead')),
      filter(Boolean),
      switchMap(id => this.#notificationService.readNotification(id)),
    ).subscribe(() => this.router.navigate([], {
        queryParams: { markNotificationAsRead: null },
        replaceUrl: true,
        queryParamsHandling: 'merge',
      }),
    );
  }

  #initSwUpdate(swUpdate: SwUpdate): void {
    if (swUpdate.isEnabled) {
      // const update$ = from(swUpdate.checkForUpdate()).pipe(filter(Boolean));
      const update$ = swUpdate.versionUpdates.pipe(filter((e) => e.type === 'VERSION_READY'));
      update$.pipe(
        switchMap(() => {
          const snackBarRef = this.snackBar.openFromTemplate(this.newReleaseTpl(), { verticalPosition: 'top' },);
          snackBarRef.instance.context['snackbarRef'] = snackBarRef;
          return snackBarRef.afterDismissed();
        }),
        filter(Boolean),
        takeUntilDestroyed(),
      ).subscribe(() => window.location.reload());
    }
  }

  #initSwPush(swPush: SwPush, userService: UserService): void {
    if (swPush.isEnabled /*&& inject(BreakpointObserver).isMatched('(display-mode: standalone)')*/) {
      swPush.subscription.pipe(
        switchMap((data) => data ? of(data) : fromPromise(swPush.requestSubscription(environment.webpush))),
        switchMap((data) => userService.user$.pipe(
            filter(Boolean),
            filter((user) => {
              const key = data.toJSON().keys?.['auth'];
              const localKey = this.#cookieService.getCookie('PushSubscriptionKey' + user.id,);
              if (!!key && localKey !== key) this.#cookieService.setCookie('PushSubscriptionKey' + user.id, key, add(new Date(), { years: 10 }),);
              return !!key && localKey !== key;
            }),
            switchMap(() => this.#notificationService.webPushLink(data)),
          ),
        ),
        catchError(() => {
          this.#cookieService.deleteCookie('PushSubscriptionKey');
          return NEVER;
        }),
      ).subscribe();
    }
  }

  #initInstallAppPrompt(): void {
    fromEvent<BeforeInstallPromptEvent>(window, 'beforeinstallprompt').pipe(
      take(1),
      filter(() => 'ontouchstart' in window || navigator.maxTouchPoints > 0),
      filter(() => this.#cookieService.getCookie('skipBeforeInstallPrompt') !== '1'),
      tap(() => this.#cookieService.setCookie('skipBeforeInstallPrompt', '1', add(new Date(), { days: 1 })))
    ).subscribe((event) => {
      const snackBarRef = this.snackBar.openFromTemplate(this.installAppTpl(), { verticalPosition: 'top' });
      snackBarRef.instance.context['snackbarRef'] = snackBarRef;
      snackBarRef.instance.context['event'] = event;
    });
  }
}
