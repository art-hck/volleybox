import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LowerCasePipe } from '@angular/common';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatModule } from '../../../common/module/mat.module';
import { EventForbiddenExceptionPayload } from '@nest/src/schedule/model/event-forbidden-exception';
import { AddToDatePipe } from '../../../common/pipe/add-to-date.pipe';
import { DurationPipe } from '../../../common/pipe/duration.pipe';

@Component({
  selector: 'app-event-modal-forbidden',
  standalone: true,
  imports: [
    MatModule,
    LowerCasePipe,
    AddToDatePipe,
    DurationPipe
  ],
  templateUrl: './event-modal-forbidden.component.html',
  styleUrl: './event-modal-forbidden.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventModalForbiddenComponent {
  readonly #data = inject(MAT_DIALOG_DATA);
  readonly error: EventForbiddenExceptionPayload = this.#data.error;
  readonly now = new Date();
}
