import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { isAfter, isFuture } from 'date-fns';
import { MatModule } from '../../module/mat.module';
import { User } from '@nest/src/user/model/user';
import { StringToColorPipe } from '../../pipe/string-to-color.pipe';
import { AbbreviationPipe } from '../../pipe/abbreviation.pipe';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../service/auth.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { HumanizeDatePipe } from '../../pipe/humanize-date.pipe';
import { UserService } from '../../service/user.service';
import { map } from 'rxjs';
import { UserNamePipe } from '../../pipe/user-name.pipe';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [MatModule, StringToColorPipe, AbbreviationPipe, CommonModule, RouterLink, HumanizeDatePipe, UserNamePipe],
  templateUrl: './user-menu.component.html',
  styleUrl: './user-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserMenuComponent {
  readonly user = input.required<User>();
  readonly close = output();
  readonly authService = inject(AuthService);
  readonly #userService = inject(UserService);

  readonly eventsSignal = toSignal(this.#userService.userInfo$.pipe(map(i => i.events)));
  readonly subscriptionsSignal = toSignal(this.#userService.userInfo$.pipe(map(i => i.subscriptions)));
  readonly futureEventsSignal = computed(() => this.#filterFutureSortByDate(this.eventsSignal(), 'date'));
  readonly futureSubscriptionsSignal = computed(
    () => this.#filterFutureSortByDate(this.subscriptionsSignal(), 'expired', item => item.amount - item.eventIds.length)
  );

  #filterFutureSortByDate<T, P extends keyof T>(items: T[] | undefined, prop: P, getTotal?: (item: T) => number): T[] {
    return (items ?? [])
      .filter(item => isFuture(item[prop] as Date))
      .filter(item => isFuture(item[prop] as Date) && (!getTotal || getTotal(item) > 0))
      .sort((a, b) => isAfter(a[prop] as Date, b[prop] as Date) ? 1 : -1);
  }
}
