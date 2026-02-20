import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatModule } from '../../../common/module/mat.module';
import { SubscriptionService } from '../../../common/service/subscription.service';
import { AsyncPipe } from '@angular/common';
import { map, Observable } from 'rxjs';
import { Subscription } from '@nest/src/subscription/model/subscription';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { EventType } from '@nest/src/schedule/model/event-type';

@Component({
  selector: 'app-event-buy',
  standalone: true,
  imports: [MatModule, ReactiveFormsModule, AsyncPipe],
  templateUrl: './event-buy.component.html',
  styleUrl: './event-buy.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class EventBuyComponent {
  readonly router = inject(Router);
  readonly #subscriptionService = inject(SubscriptionService);
  readonly #dialogRef = inject(MatDialogRef<EventBuyComponent>);
  readonly #destroyRef = inject(DestroyRef);
  readonly type: EventType = inject(MAT_DIALOG_DATA).type;
  readonly selectedSubscription = new FormControl<Subscription | null>(null);
  readonly suitableSubscriptions$: Observable<Subscription[]> = this.#subscriptionService.subscriptions$.pipe(
    map(subscriptions => subscriptions.filter(({ eventTypeIds }) => eventTypeIds.includes(this.type.id)))
  );

  submit() {
    if (this.selectedSubscription.value) {
      this.#subscriptionService.buy(this.selectedSubscription.value.id).pipe(takeUntilDestroyed(this.#destroyRef))
        .subscribe(() => this.#dialogRef.close(true));
    }
  }
}
