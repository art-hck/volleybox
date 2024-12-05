import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogTemplateDirective } from '../../common/directive/mat-dialog-template.directive';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatModule } from '../../common/module/mat.module';
import { MatStepperModule } from '@angular/material/stepper';
import { IsTodayPipe } from '../../common/pipe/is-today.pipe';
import { IsTomorrowPipe } from '../../common/pipe/is-tomorrow.pipe';
import { IsFuturePipe } from '../../common/pipe/is-future.pipe';
import { IsSameMonthPipe } from '../../common/pipe/is-same-month.pipe';
import { ThemeService } from '../../common/service/theme.service';
import { UserService } from '../../common/service/user.service';
import { UserNamePipe } from '../../common/pipe/user-name.pipe';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, MatModule, MatStepperModule, MatDialogTemplateDirective, RouterLinkActive, IsTodayPipe, IsTomorrowPipe, IsFuturePipe, IsSameMonthPipe, RouterOutlet, RouterLink, UserNamePipe],
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserComponent {
  readonly router = inject(Router);
  readonly #userService = inject(UserService);
  readonly user$ = this.#userService.user$;
  readonly userInfo$ = this.#userService.userInfo$;
  readonly themeService = inject(ThemeService);

  close() {
    this.router.navigate(['', { outlets: { modal: null } }], { queryParamsHandling: 'preserve' });
  }
}
