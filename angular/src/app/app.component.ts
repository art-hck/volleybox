import { ChangeDetectionStrategy, Component, DestroyRef, inject, PLATFORM_ID, TemplateRef, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeService } from './common/service/theme.service';
import { SwPush, SwUpdate } from '@angular/service-worker';
import { filter, from, fromEvent, switchMap, take, tap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule, isPlatformBrowser, Location } from '@angular/common';
import { appMenu } from './app.menu';
import { IS_INITIAL_ROUTING_TOKEN } from './common/token/previous-route.token';
import { Meta } from '@angular/platform-browser';
import { LoadingBarService } from './common/service/loading-bar.service';
import { environment } from '../environments/environment';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from './component/auth/auth.service';
import { BeforeInstallPromptEvent } from './common/utils/before-install-prompt-event';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { FormsModule } from '@angular/forms';
import { CookieService } from './common/service/cookie.service';
import { add } from 'date-fns';
import { MatModule } from './common/module/mat.module';
import { NotificationService } from './common/service/notification.service';
import { Notification } from '@nest/src/notification/models/notification';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatModule, CdkTrapFocus, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  readonly newReleaseTpl = viewChild.required<TemplateRef<void>>('newReleaseTpl');
  readonly installAppTpl = viewChild.required<TemplateRef<void>>('installAppTpl');
  readonly snackBar = inject(MatSnackBar);
  readonly themeService = inject(ThemeService);
  readonly router = inject(Router);
  readonly location = inject(Location);
  readonly platformID = inject(PLATFORM_ID);
  readonly authService = inject(AuthService);
  readonly notificationService = inject(NotificationService);
  readonly loadingBarService = inject(LoadingBarService);

  readonly menuItems = appMenu(isPlatformBrowser(this.platformID));
  readonly isPlatformBrowser = isPlatformBrowser;
  readonly #destroyRef = inject(DestroyRef);

  constructor() {
    const swUpdate = inject(SwUpdate);
    const swPush = inject(SwPush);
    const cookie = inject(CookieService);

    // this.sw.versionUpdates.pipe(filter(e => e.type === 'VERSION_READY'), takeUntilDestroyed()).subscribe(() => {
    //   this.snackBar.open('Доступна новая версия!', 'Обновить', { verticalPosition: "top" })
    //     .onAction().subscribe(() => location?.reload());
    // });

    if (isPlatformBrowser(this.platformID) && swPush.isEnabled) {
      from(swUpdate.checkForUpdate()).pipe(
        filter(Boolean),
        switchMap(() => {
          const snackBarRef = this.snackBar.openFromTemplate(this.newReleaseTpl(), { verticalPosition: "top" });
          snackBarRef.instance.context['snackbarRef'] = snackBarRef;
          return snackBarRef.afterDismissed();
        }),
        takeUntilDestroyed()
      ).subscribe(() => window.location.reload());

      swPush.requestSubscription({ serverPublicKey: environment.webpush.serverPublicKey }).catch(() => null);

      fromEvent<BeforeInstallPromptEvent>(window, 'beforeinstallprompt').pipe(
        take(1),
        filter(() => 'ontouchstart' in window) || (navigator.maxTouchPoints > 0),
        filter(() => cookie.getCookie('skipBeforeInstallPrompt') !== '1'),
        tap(() => cookie.setCookie('skipBeforeInstallPrompt', '1', add(new Date(), { days: 1 })))
      ).subscribe(event => {
        const snackBarRef = this.snackBar.openFromTemplate(this.installAppTpl(), { verticalPosition: "top" });
        snackBarRef.instance.context['snackbarRef'] = snackBarRef;
        snackBarRef.instance.context['event'] = event;
      });
    }

    inject(IS_INITIAL_ROUTING_TOKEN);

    inject(Meta).addTags([
      {
        name: 'description',
        content: 'Стоимость пробной тренировки - XXX руб. Стоимость абонемента - от XXX руб/мес. Дарим скидку X% всем новым ученикам на первый месяц тренировок!'
      },
      {
        name: 'keywords',
        content: 'школа волейбола, секция волейбола,тренировка по волейболу, тренер по волейболу, записаться на тренировку по волейболу'
      },
    ]);
  }

  linkToOutlet(link: string | unknown[]) {
    return Array.isArray(link) ? link : [{
      outlets: {
        primary: link,
        sidebar: null
      }
    }];
  };

  readNotification(notification: Notification) {
    this.notificationService.readNotification(notification.id).pipe(takeUntilDestroyed(this.#destroyRef)).subscribe(() => {
      notification.unread = false;
    });
  }

}
