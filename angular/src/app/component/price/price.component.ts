import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { subscriptions } from '@nest/src/subscription/mocks/subscriptions';
import { PriceService } from './price.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { scan, Subject, tap } from 'rxjs';


import { EventTypeIds } from '@nest/src/schedule/models/event-type-ids';
import { MatModule } from '../../common/module/mat.module';

@Component({
  selector: 'app-price',
  standalone: true,
  imports: [CommonModule, MatModule, ReactiveFormsModule],
  templateUrl: './price.component.html',
  styleUrl: './price.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PriceComponent {
  readonly #destroyRef = inject(DestroyRef);
  readonly #loading$ = new Subject<{ id: string; isLoading: boolean }>();
  readonly firstTime = new FormControl(true);
  readonly pricesExtended = subscriptions.filter(s => !s.eventTypeIds.includes(EventTypeIds.Group));
  readonly prices = subscriptions.filter(s => s.eventTypeIds.includes(EventTypeIds.Group));
  readonly allPrices = subscriptions;
  readonly priceService = inject(PriceService);
  readonly snackBar = inject(MatSnackBar);
  readonly loadingIndicators = new Map<string, boolean>();
  readonly loading$ = this.#loading$.pipe(scan((map: Map<string, boolean>, { id, isLoading }) => map.set(id, isLoading), new Map()));

  buy(id: string) {
    this.loadingIndicators.set(id, true);
    this.#loading$.next({ id, isLoading: true });
    this.priceService.buy(id).pipe(
      tap(() => this.loadingIndicators.set(id, false)),
      tap(() => this.#loading$.next({ id, isLoading: false })),
      tap(() => this.snackBar.open('Вы приобрели абонемент, теперь можно записаться на тренировку', '', { duration: 1000 })),
      takeUntilDestroyed(this.#destroyRef)
    ).subscribe();
  }
}
