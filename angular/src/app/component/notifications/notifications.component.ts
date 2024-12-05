import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../common/service/notification.service';
import { Notification } from '@nest/src/notification/model/notification';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatModule } from '../../common/module/mat.module';
import { JsonPipe } from '@angular/common';
import { OutletsService } from '../../common/service/outlets.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [MatModule, RouterLink, JsonPipe],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotificationsComponent {
  readonly router = inject(Router);
  readonly notificationService = inject(NotificationService);
  readonly #outletsService = inject(OutletsService);
  readonly #destroyRef = inject(DestroyRef);
  readonly sidenav = this.#outletsService.getSidenav('right');

  readNotification({ id, unread }: Notification) {
    this.sidenav.close();
    if (unread) {
      this.notificationService.readNotification(id)
        .pipe(takeUntilDestroyed(this.#destroyRef))
        .subscribe();
    }
  }

  // linkToOutlet(link: string | unknown[]) {
  //   console.log(link);
  //   return ['', { outlets: { modal: ['welcome'] } }];
  //   return Array.isArray(link) ? link : [{
  //     outlets: {
  //       primary: link,
  //       // rightSidebar: null
  //     }
  //   }];
  // };
}
