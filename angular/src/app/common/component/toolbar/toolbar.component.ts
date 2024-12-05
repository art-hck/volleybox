import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { MatModule } from '../../module/mat.module';
import { Router, RouterModule } from '@angular/router';
import { MENU } from '../../token/menu.token';
import { AsyncPipe, DatePipe } from '@angular/common';
import { ThemeService } from '../../service/theme.service';
import { NotificationService } from '../../service/notification.service';
import { UserMenuComponent } from '../user-menu/user-menu.component';
import { User } from '@nest/src/user/model/user';
import { MatMenuTrigger } from '@angular/material/menu';
import { ScheduleService } from '../../../component/schedule/schedule.service';
import { map } from 'rxjs';
import { isAfter, isFuture } from 'date-fns';
import { IsTodayPipe } from '../../pipe/is-today.pipe';
import { IsTomorrowPipe } from '../../pipe/is-tomorrow.pipe';
import { IsThisWeekPipe } from '../../pipe/is-this-week.pipe';
import { HumanizeDatePipe } from '../../pipe/humanize-date.pipe';
import { UserService } from '../../service/user.service';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [MatModule, RouterModule, UserMenuComponent, AsyncPipe, DatePipe, IsTodayPipe, IsTomorrowPipe, IsThisWeekPipe, HumanizeDatePipe],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToolbarComponent {
  readonly #notificationService = inject(NotificationService);
  readonly #router = inject(Router);

  readonly themeService = inject(ThemeService);
  readonly userService = inject(UserService);
  readonly unreadNotifications = computed(() => this.#notificationService.notificationsSignal().filter(i => i.unread).length);
  readonly profileMenu = viewChild.required<MatMenuTrigger>('profileMenu');

  readonly futureEvents$ = this.userService.userInfo$.pipe(
    map(({ events }) => events.filter(e => isFuture(e.date)).sort((a, b) => isAfter(a.date, b.date) ? 1 : -1))
  );

  readonly menu = inject(MENU);

  openProfileMenu(user: User | null) {
    if (user) {
      this.profileMenu().openMenu();
    } else {
      this.#router.navigate(['', { outlets: { modal: ['auth'] } }]);
    }
  }

  hasRole(roles: User['roles'], user: User): boolean {
    return user.roles.some(role => roles.includes(role));
  }
}
