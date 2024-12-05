import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl } from '@angular/forms';
import { combineLatest, map } from 'rxjs';
import { EventComponent } from '../event.component';
import { CheckboxGroupControlComponent } from '../../../../common/component/checkbox-group-control/checkbox-group-control.component';
import { AddToDatePipe } from '../../../../common/pipe/add-to-date.pipe';
import { IsFuturePipe } from '../../../../common/pipe/is-future.pipe';
import { MatModule } from '../../../../common/module/mat.module';
import { GameRoleNamePipe } from '../../../../common/pipe/game-role-name.pipe';
import { StringToColorPipe } from '../../../../common/pipe/string-to-color.pipe';
import { AbbreviationPipe } from '../../../../common/pipe/abbreviation.pipe';
import { UserService } from '../../../../common/service/user.service';
import { UserNamePipe } from '../../../../common/pipe/user-name.pipe';

@Component({
  selector: 'app-event-info',
  standalone: true,
  imports: [CommonModule, MatModule, RouterLink, CheckboxGroupControlComponent, AddToDatePipe, IsFuturePipe, GameRoleNamePipe, StringToColorPipe, AbbreviationPipe, UserNamePipe],
  templateUrl: './event-info.component.html',
  styleUrl: './event-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventInfoComponent {
  readonly showInfo = signal(true);
  readonly rate = new FormControl();
  showTextarea = false;
  readonly event$ = inject(EventComponent).event$;
  readonly user$ = inject(UserService).user$;
  readonly inIn$ = combineLatest([this.event$, this.user$]).pipe(map(([event, user]) => user && event.members.some(m => m.id === user.id)));
}
