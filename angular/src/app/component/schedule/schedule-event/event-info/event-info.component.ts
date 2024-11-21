import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl } from '@angular/forms';
import { map } from 'rxjs';
import { EventComponent } from '../event.component';
import { CheckboxGroupControlComponent } from '../../../../common/component/checkbox-group-control/checkbox-group-control.component';
import { AuthService } from '../../../auth/auth.service';
import { AddToDatePipe } from '../../../../common/pipe/add-to-date.pipe';
import { IsFuturePipe } from '../../../../common/pipe/is-future.pipe';
import { MatModule } from '../../../../common/module/mat.module';

@Component({
  selector: 'app-event-info',
  standalone: true,
  imports: [CommonModule, MatModule, RouterLink, CheckboxGroupControlComponent, AddToDatePipe, IsFuturePipe],
  templateUrl: './event-info.component.html',
  styleUrl: './event-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventInfoComponent {
  readonly showInfo = signal(true);
  readonly rate = new FormControl();
  showTextarea = false;
  readonly event$ = inject(EventComponent).event$;
  readonly user$ = inject(AuthService).user$;
  readonly players$ = this.event$.pipe(map(event => [
    { name: 'Воскобойник Антон', role: ['Доигровщик'] },
    { name: 'Щедрин Анатолий', role: ['Доигровщик'] },
    { name: 'Мигачев Николай', role: ['Доигровщик', 'Диагональный'] },
    { name: 'Попов Илья', role: ['Связующий'] },
    { name: 'Севрюков Юрий', role: ['Доигровщик'] },
    { name: 'Цой Евгений', role: ['Центральный блокирующий'] },
    { name: 'Панфилов Дмитрий', role: ['Универсал'] },
    { name: 'Потехин Александр', role: ['Доигровщик'] },
    { name: 'Авдеев Владислав', role: ['Центральный блокирующий'] },
    { name: 'Андросенко Костя', role: ['Доигровщик'] },
    { name: 'Матрунчик Андрей', role: ['Универсал'] },
    { name: 'Шиянов Степан', role: ['Связующий'] },
    { name: 'Байдин Артём', role: ['Либеро'] },
    { name: 'Козлов Евгений', role: ['Центральный блокирующий'] }
  ].sort(() => Math.random() - 0.5).splice(0, event.members.length)));
}
