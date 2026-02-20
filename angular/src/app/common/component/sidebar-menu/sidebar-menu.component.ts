import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatModule } from '../../module/mat.module';
import { RouterModule } from '@angular/router';
import { MENU } from '../../token/menu.token';
import { ThemeService } from '../../service/theme.service';
import { CommonModule, I18nPluralPipe, NgLocalization } from '@angular/common';
import { OutletsService } from '../../service/outlets.service';
import { isAfter, isFuture, isPast } from 'date-fns';
import { HumanizeDatePipe } from '../../pipe/humanize-date.pipe';
import { SidebarMenuUserComponent } from './sidebar-menu-user/sidebar-menu-user.component';
import { UserService } from '../../service/user.service';
import { HasRolesPipe } from '../../pipe/has-roles.pipe';
import { map, of, withLatestFrom } from 'rxjs';

@Component({
  selector: 'app-sidebar-menu',
  standalone: true,
  imports: [MatModule, RouterModule, CommonModule, SidebarMenuUserComponent, HasRolesPipe],
  templateUrl: './sidebar-menu.component.html',
  styleUrl: './sidebar-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class SidebarMenuComponent {
  readonly #humanizeDatePipe = new HumanizeDatePipe();
  readonly #i18nPluralPipe = new I18nPluralPipe(inject(NgLocalization));
  readonly #outletsService = inject(OutletsService);
  readonly #userService = inject(UserService);

  readonly themeService = inject(ThemeService);
  readonly sidenav = this.#outletsService.getSidenav('left');
  readonly user$ = this.#userService.user$;
  readonly menu$ = of(inject(MENU)).pipe(
    withLatestFrom(this.#userService.userEvents$, this.#userService.userSubscriptions$),
    map(([menu, userEvents, userSubscriptions]) => {
      const subscriptionsMenuItem = menu.find(({ id }) => id === 'subscriptions');
      const eventMenuItem = menu.find(({ id }) => id === 'events');

      if (subscriptionsMenuItem) {
        const futureSubscriptions = this.#filterFutureSortByDate(userSubscriptions, 'expired', item => item.subscription.amount - item.eventIds.length)
          .filter(item => !item.frozenStart || !item.frozenEnd || isFuture(item.frozenStart) || isPast(item.frozenEnd));
        const nearestSubscription = futureSubscriptions[0];
        const total = nearestSubscription ? nearestSubscription.subscription.amount - nearestSubscription.eventIds.length : 0;
        const expired = this.#humanizeDatePipe.transform(nearestSubscription?.expired, 'd MMMM');
        subscriptionsMenuItem.counter = futureSubscriptions.length;
        subscriptionsMenuItem.description = this.#i18nPluralPipe.transform(total, {
          one: `# занятие до ${expired}`,
          few: `# занятия до ${expired}`,
          other: `# занятий до ${expired}`,
          "=0": `У вас нет абонементов`,
        });
      }

      if (eventMenuItem) {
        const futureEvents = this.#filterFutureSortByDate(userEvents, 'date');
        const nearestEvent = futureEvents[0];
        eventMenuItem.counter = futureEvents.length;
        if (nearestEvent) {
          eventMenuItem.description = `${this.#humanizeDatePipe.transform(nearestEvent.date, 'd MMMM')} ${nearestEvent.type.shortName.toLowerCase()}`;
        } else {
          eventMenuItem.description = 'Вы никуда не записаны';
        }
      }

      return menu;
    })
  );

  #filterFutureSortByDate<T, P extends keyof T>(items: T[] | undefined, prop: P, getTotal?: (item: T) => number): T[] {
    return (items ?? [])
      .filter(item => isFuture(item[prop] as Date) && (!getTotal || getTotal(item) > 0))
      .sort((a, b) => isAfter(a[prop] as Date, b[prop] as Date) ? 1 : -1);
  }
}
