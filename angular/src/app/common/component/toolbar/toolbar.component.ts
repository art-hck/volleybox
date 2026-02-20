import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { MatModule } from '../../module/mat.module';
import { Router, RouterModule } from '@angular/router';
import { MENU } from '../../token/menu.token';
import { AsyncPipe, DatePipe } from '@angular/common';
import { ThemeService } from '../../service/theme.service';
import { NotificationService } from '../../service/notification.service';
import { UserMenuComponent } from '../user-menu/user-menu.component';
import { Me } from '@nest/src/user/model/user';
import { MatMenuTrigger } from '@angular/material/menu';
import { map } from 'rxjs';
import { isAfter, isFuture } from 'date-fns';
import { HumanizeDatePipe } from '../../pipe/humanize-date.pipe';
import { UserService } from '../../service/user.service';
import { HasRolesPipe } from '../../pipe/has-roles.pipe';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [MatModule, RouterModule, UserMenuComponent, AsyncPipe, DatePipe, HumanizeDatePipe, HasRolesPipe],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToolbarComponent {
  readonly #notificationService = inject(NotificationService);
  readonly #router = inject(Router);

  readonly themeService = inject(ThemeService);
  readonly userService = inject(UserService);
  readonly user$ = this.userService.user$;
  readonly unreadNotifications = computed(() => this.#notificationService.notificationsSignal().filter(i => i.unread).length);
  readonly profileMenu = viewChild.required<MatMenuTrigger>('profileMenu');

  readonly futureEvents$ = this.userService.userEvents$.pipe(
    map(events => events.filter(e => isFuture(e.date)).sort((a, b) => isAfter(a.date, b.date) ? 1 : -1))
  );

  readonly menu = inject(MENU);

  openProfileMenu(user: Me | null) {
    if (user) {
      this.profileMenu().openMenu();
    } else {
      this.#router.navigate(['', { outlets: { modal: ['auth'] } }]);
    }
  }
}
