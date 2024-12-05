import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatModule } from '../../module/mat.module';
import { RouterModule } from '@angular/router';
import { MENU } from '../../token/menu.token';
import { ThemeService } from '../../service/theme.service';
import { CommonModule, I18nPluralPipe, NgLocalization } from '@angular/common';
import { User } from '@nest/src/user/model/user';
import { OutletsService } from '../../service/outlets.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { isAfter, isFuture } from 'date-fns';
import { HumanizeDatePipe } from '../../pipe/humanize-date.pipe';
import { GameRoleNamePipe } from '../../pipe/game-role-name.pipe';
import { AbbreviationPipe } from '../../pipe/abbreviation.pipe';
import { StringToColorPipe } from '../../pipe/string-to-color.pipe';
import { SidebarMenuUserComponent } from './sidebar-menu-user/sidebar-menu-user.component';
import { UserService } from '../../service/user.service';

@Component({
  selector: 'app-sidebar-menu',
  standalone: true,
  imports: [MatModule, RouterModule, CommonModule, HumanizeDatePipe, GameRoleNamePipe, AbbreviationPipe, StringToColorPipe, SidebarMenuUserComponent],
  templateUrl: './sidebar-menu.component.html',
  styleUrl: './sidebar-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarMenuComponent {
  readonly #humanizeDatePipe = new HumanizeDatePipe();
  readonly #i18nPluralPipe = new I18nPluralPipe(inject(NgLocalization));
  readonly #outletsService = inject(OutletsService);
  readonly #menu = inject(MENU);

  readonly userService = inject(UserService);
  readonly themeService = inject(ThemeService);
  readonly sidenav = this.#outletsService.getSidenav('left');
  readonly userInfoSignal = toSignal(this.userService.userInfo$);
  readonly futureEventsSignal = computed(() => this.#filterFutureSortByDate(this.userInfoSignal()?.events, 'date'));
  readonly futureSubscriptionsSignal = computed(
    () => this.#filterFutureSortByDate(this.userInfoSignal()?.subscriptions, 'expired', item => item.amount - item.eventIds.length)
  );
  readonly nearestSubscription = computed(() => this.futureSubscriptionsSignal().at(0));
  readonly menu = computed(() => {
    const subscriptionsMenuItem = this.#menu.find(({ id }) => id === 'subscriptions')!;
    const eventMenuItem = this.#menu.find(({ id }) => id === 'events')!;
    const nearestSubscription = this.nearestSubscription();
    subscriptionsMenuItem.counter = this.futureSubscriptionsSignal().length;
    eventMenuItem.counter = this.futureEventsSignal().length;

    const total = nearestSubscription ? nearestSubscription.amount - nearestSubscription.eventIds.length : 0;
    const expired = this.#humanizeDatePipe.transform(nearestSubscription?.expired, 'd MMMM');
    subscriptionsMenuItem.description = this.#i18nPluralPipe.transform(total, {
      one: `# занятие до ${expired}`,
      few: `# занятия до ${expired}`,
      other: `# занятий до ${expired}`,
      "=0": `У вас нет абонементов`,
    });

    const nearestEvent = this.futureEventsSignal().at(0);
    if (nearestEvent) {
      eventMenuItem.description = `${this.#humanizeDatePipe.transform(nearestEvent.date, 'd MMMM')} ${nearestEvent.type.shortName.toLowerCase()}`;
    } else {
      eventMenuItem.description = 'Вы никуда не записаны';
    }

    return [...this.#menu];
  });

  hasRole(roles: User['roles'], user: User): boolean {
    return user.roles.some(role => roles.includes(role));
  }

  #filterFutureSortByDate<T, P extends keyof T>(items: T[] | undefined, prop: P, getTotal?: (item: T) => number): T[] {
    return (items ?? [])
      .filter(item => isFuture(item[prop] as Date) && (!getTotal || getTotal(item) > 0))
      .sort((a, b) => isAfter(a[prop] as Date, b[prop] as Date) ? 1 : -1);
  }
}
