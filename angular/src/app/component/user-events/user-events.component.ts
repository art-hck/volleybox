import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from "@angular/common";
import { IsFuturePipe } from "../../common/pipe/is-future.pipe";
import { IsSameMonthPipe } from "../../common/pipe/is-same-month.pipe";
import { IsTodayPipe } from "../../common/pipe/is-today.pipe";
import { IsTomorrowPipe } from "../../common/pipe/is-tomorrow.pipe";
import { RouterModule } from '@angular/router';
import { HumanizeDatePipe } from '../../common/pipe/humanize-date.pipe';
import { OutletsService } from '../../common/service/outlets.service';
import { MatModule } from '../../common/module/mat.module';
import { UserService } from '../../common/service/user.service';
import { map } from 'rxjs';

@Component({
  selector: 'app-user-events',
  standalone: true,
  imports: [CommonModule, IsFuturePipe, IsSameMonthPipe, IsTodayPipe, IsTomorrowPipe, RouterModule, MatModule, HumanizeDatePipe],
  templateUrl: './user-events.component.html',
  styleUrl: './user-events.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserEventsComponent {
  readonly #outletsService = inject(OutletsService);
  readonly #userService = inject(UserService);
  readonly userEvents$ = this.#userService.userInfo$.pipe(map(i => i.events));
  readonly sidebar = this.#outletsService.getSidenav('right');

}
