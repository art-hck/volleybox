import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SubscriptionService } from '../../common/service/subscription.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, map, scan, shareReplay, Subject, tap } from 'rxjs';
import { MatModule } from '../../common/module/mat.module';

@Component({
  selector: 'app-price',
  standalone: true,
  imports: [CommonModule, MatModule, ReactiveFormsModule],
  templateUrl: './price.component.html',
  styleUrl: './price.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class PriceComponent {
  readonly #destroyRef = inject(DestroyRef);
  readonly #loading$ = new Subject<{ id: string; isLoading: boolean }>();

  readonly subscriptionService = inject(SubscriptionService);
  readonly snackBar = inject(MatSnackBar);
  readonly firstTime = new FormControl(true);
  readonly allPrices$ = this.subscriptionService.subscriptions$.pipe(shareReplay(1));
  readonly pricesExtended$ = this.allPrices$.pipe(map(s => s.filter(s => !s.primary)));
  readonly prices$ = this.allPrices$.pipe(map(s => s.filter(s => s.primary)));
  readonly loadingIndicators = new Map<string, boolean>();
  readonly loading$ = this.#loading$.pipe(debounceTime(100), scan((map: Map<string, boolean>, {
    id,
    isLoading
  }) => map.set(id, isLoading), new Map()));

  buy(id: string) {
    this.loadingIndicators.set(id, true);
    this.#loading$.next({ id, isLoading: true });
    this.subscriptionService.buy(id).pipe(
      tap(() => this.loadingIndicators.set(id, false)),
      tap(() => this.#loading$.next({ id, isLoading: false })),
      tap(() => this.snackBar.open('Вы приобрели абонемент, теперь можно записаться на занятие', '', { duration: 1000 })),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }
}
