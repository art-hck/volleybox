import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatModule } from '../../../module/mat.module';
import { AsyncPipe, CommonModule } from '@angular/common';
import { AuthService } from '../../../service/auth.service';
import { AbbreviationPipe } from '../../../pipe/abbreviation.pipe';
import { GameRoleNamePipe } from '../../../pipe/game-role-name.pipe';
import { OutletsService } from '../../../service/outlets.service';
import { RouterModule } from '@angular/router';
import { StringToColorPipe } from '../../../pipe/string-to-color.pipe';
import { UserService } from '../../../service/user.service';
import { UserNamePipe } from '../../../pipe/user-name.pipe';

@Component({
  selector: 'app-sidebar-menu-user',
  standalone: true,
  imports: [CommonModule, MatModule, RouterModule, AsyncPipe, AbbreviationPipe, GameRoleNamePipe, StringToColorPipe, UserNamePipe],
  templateUrl: './sidebar-menu-user.component.html',
  styleUrl: './sidebar-menu-user.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarMenuUserComponent {
  readonly #outletsService = inject(OutletsService);

  readonly authService = inject(AuthService);
  readonly userService = inject(UserService);
  readonly user$ = this.userService.user$;
  readonly sidenav = this.#outletsService.getSidenav('left');
}
