import { ChangeDetectionStrategy, Component, effect, inject, PLATFORM_ID, TemplateRef, viewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { SwPush, SwUpdate } from '@angular/service-worker';
import { filter, from, fromEvent, switchMap, take, tap } from 'rxjs';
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

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MatModule, RouterModule, ToolbarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  readonly newReleaseTpl = viewChild.required<TemplateRef<void>>('newReleaseTpl');
  readonly installAppTpl = viewChild.required<TemplateRef<void>>('installAppTpl');
  readonly leftSidebar = viewChild.required<MatSidenav>('leftSidebar');
  readonly rightSidebar = viewChild.required<MatSidenav>('rightSidebar');
  readonly snackBar = inject(MatSnackBar);
  readonly router = inject(Router);
  readonly location = inject(Location);
  readonly platformID = inject(PLATFORM_ID);
  readonly loadingBarService = inject(LoadingBarService);
  readonly outletsService = inject(OutletsService);
  readonly userNamePipe = new UserNamePipe();

  readonly isPlatformBrowser = isPlatformBrowser;

  constructor() {
    this.#initServiceWorker(inject(SwUpdate), inject(SwPush), inject(CookieService));
    this.#addMetaTags(inject(Meta));

    inject(WsService).listen('signToEvent')
      .subscribe(({ user }) => this.snackBar.open(`${this.userNamePipe.transform(user)} только что записался на тренировку!`, '', { duration: 2000 }));

    inject(IS_INITIAL_ROUTING);
    effect(() => {
      this.outletsService.registerSidenav('left', this.leftSidebar());
      this.outletsService.registerSidenav('right', this.rightSidebar());
    });
  }

  #addMetaTags(meta: Meta) {
    meta.addTags([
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

  #initServiceWorker(swUpdate: SwUpdate, swPush: SwPush, cookie: CookieService) {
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
  }
}
