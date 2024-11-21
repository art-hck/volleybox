import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { SwPush } from '@angular/service-worker';
import { fromPromise } from 'rxjs/internal/observable/innerFrom';
import { AsyncPipe, isPlatformBrowser, JsonPipe } from '@angular/common';
import { catchError, EMPTY } from 'rxjs';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [MatSidenavModule, JsonPipe, AsyncPipe],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AboutComponent {
  readonly #swPush = inject(SwPush);
  readonly #isAvailable  = isPlatformBrowser(inject(PLATFORM_ID)) && this.#swPush.isEnabled;
  readonly subscription$ = this.#isAvailable && fromPromise(this.#swPush.requestSubscription(environment.webpush)).pipe(catchError(() => EMPTY));
}
