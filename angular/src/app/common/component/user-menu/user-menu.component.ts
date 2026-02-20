import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { isAfter, isFuture, isPast } from 'date-fns';
import { MatModule } from '../../module/mat.module';
import { Me } from '@nest/src/user/model/user';
import { StringToColorPipe } from '../../pipe/string-to-color.pipe';
import { AbbreviationPipe } from '../../pipe/abbreviation.pipe';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../service/auth.service';
import { HumanizeDatePipe } from '../../pipe/humanize-date.pipe';
import { UserService } from '../../service/user.service';
import { map, Observable } from 'rxjs';
import { UserNamePipe } from '../../pipe/user-name.pipe';
import { CapitalizePipe } from '../../pipe/capitalize.pipe';
import { HasRolesPipe } from '../../pipe/has-roles.pipe';
import { UserSubscription } from '@nest/src/subscription/model/user-subscription';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [MatModule, StringToColorPipe, AbbreviationPipe, CommonModule, RouterLink, HumanizeDatePipe, UserNamePipe, CapitalizePipe, HasRolesPipe],
  templateUrl: './user-menu.component.html',
  styleUrl: './user-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserMenuComponent {
  readonly user = input.required<Me>();
  readonly close = output();
  readonly authService = inject(AuthService);
  readonly userService = inject(UserService);
  readonly futureEvents$ = this.userService.userEvents$.pipe(map(items => this.#filterFutureSortByDate(items, 'date')));
  readonly futureSubscriptions$: Observable<UserSubscription[]> = this.userService.userSubscriptions$.pipe(
    map(items => this.#filterFutureSortByDate(items, 'expired', item => item.subscription.amount - item.eventIds.length)),
    map(items => items.filter(item => !item.frozenStart || !item.frozenEnd || isFuture(item.frozenStart) || isPast(item.frozenEnd)))
  );


  #filterFutureSortByDate<T, P extends keyof T>(items: T[] | undefined, prop: P, getTotal?: (item: T) => number): T[] {
    return (items ?? [])
      .filter(item => isFuture(item[prop] as Date))
      .filter(item => isFuture(item[prop] as Date) && (!getTotal || getTotal(item) > 0))
      .sort((a, b) => isAfter(a[prop] as Date, b[prop] as Date) ? 1 : -1);
  }
}
