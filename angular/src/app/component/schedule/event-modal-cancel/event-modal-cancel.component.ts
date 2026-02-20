import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatModule } from '../../../common/module/mat.module';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EventCancelRequest } from '@nest/src/schedule/request/event-cancel.request';
import { CdkTrapFocus } from '@angular/cdk/a11y';

@Component({
  selector: 'app-event-modal-cancel',
  standalone: true,
  imports: [MatModule, ReactiveFormsModule, CdkTrapFocus],
  templateUrl: './event-modal-cancel.component.html',
  styleUrl: './event-modal-cancel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventModalCancelComponent {
  readonly form = inject(FormBuilder).nonNullable.group<EventCancelRequest>({
    description: '',
    sendNotification: true,
    refund: true
  });

  constructor() {
    this.form.patchValue(inject(MAT_DIALOG_DATA), { emitEvent: false });
  }
}
