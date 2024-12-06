import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID } from '@angular/core';
import { MatSidenavModule } from "@angular/material/sidenav";
import { AsyncPipe, isPlatformBrowser, JsonPipe } from "@angular/common";
import { SwPush } from '@angular/service-worker';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { environment } from '../../../environments/environment';
import { catchError, EMPTY } from 'rxjs';

@Component({
  selector: 'app-places',
  standalone: true,
  imports: [
    MatSidenavModule,
    AsyncPipe,
    JsonPipe
  ],
  templateUrl: './places.component.html',
  styleUrl: './places.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class PlacesComponent {
  readonly #swPush = inject(SwPush);
  readonly #isAvailable = isPlatformBrowser(inject(PLATFORM_ID)) && this.#swPush.isEnabled;
  readonly subscription$ = this.#isAvailable && fromPromise(this.#swPush.requestSubscription(environment.webpush)).pipe(catchError(() => EMPTY));

}
