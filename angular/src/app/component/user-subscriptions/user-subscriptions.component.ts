import { ChangeDetectionStrategy, Component, DestroyRef, inject, TemplateRef, viewChild } from '@angular/core';
import { CommonModule } from "@angular/common";
import { RouterModule } from '@angular/router';
import { OutletsService } from '../../common/service/outlets.service';
import { MatModule } from '../../common/module/mat.module';
import { UserService } from '../../common/service/user.service';
import { BehaviorSubject, combineLatest, filter, map, Observable, shareReplay, switchMap } from 'rxjs';
import { SubscriptionService } from '../../common/service/subscription.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { isAfter, isFuture, isWithinInterval } from 'date-fns';
import { UserSubscription } from '@nest/src/subscription/model/user-subscription';
import { MatDialog } from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AddToDatePipe } from '../../common/pipe/add-to-date.pipe';

@Component({
  selector: 'app-user-subscriptions',
  standalone: true,
  imports: [CommonModule, RouterModule, MatModule, FormsModule, ReactiveFormsModule, AddToDatePipe],
  templateUrl: './user-subscriptions.component.html',
  styleUrl: './user-subscriptions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class UserSubscriptionsComponent {
  readonly #outletsService = inject(OutletsService);
  readonly #userService = inject(UserService);
  readonly #subscriptionService = inject(SubscriptionService);
  readonly #dialog = inject(MatDialog);
  readonly #destroyRef = inject(DestroyRef);
  readonly sidebar = this.#outletsService.getSidenav('right');
  readonly freezeConfirmTpl = viewChild.required<TemplateRef<{ userSubscription: UserSubscription }>>('freezeConfirm');
  readonly today = new Date();
  readonly onlyActive$ = new BehaviorSubject(true);
  readonly userSubscriptions$: Observable<UserSubscription[]> = combineLatest([this.#userService.userSubscriptions$, this.onlyActive$]).pipe(
    map(([items, onlyActive]) => {
      return items
        .filter(item => !onlyActive || this.isActive(item) || this.isFrozen(item))
        .sort((a, b) => Number(this.isActive(b)) - Number(this.isActive(a)) || (isAfter(a.expired, b.expired) ? -1 : 1))
    }),
    shareReplay(1)
  );

  freeze(userSubscription: UserSubscription) {
    this.#dialog.open(this.freezeConfirmTpl(), { width: '328px', data: userSubscription }).afterClosed().pipe(
      filter(Boolean),
      switchMap(() => this.#subscriptionService.freeze(userSubscription.id)),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }

  isActive(userSubscription: UserSubscription): boolean {
    const { expired, subscription, eventIds } = userSubscription;
    return isFuture(expired) && subscription.amount > eventIds.length && !this.isFrozen(userSubscription);
  }

  isFrozen({ frozenStart: start, frozenEnd: end }: UserSubscription): boolean {
    return !!start && !!end && isWithinInterval(this.today, { start, end });
  }
}
