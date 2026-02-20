import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatModule } from '../../../common/module/mat.module';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { EntityService } from '../../../common/service/entity.service';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-event-modal-substitution',
  standalone: true,
  imports: [MatModule, ReactiveFormsModule, CdkTrapFocus, AsyncPipe],
  templateUrl: './event-modal-substitution.component.html',
  styleUrl: './event-modal-substitution.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventModalSubstitutionComponent {
  readonly #fb = inject(FormBuilder);
  readonly form = this.#fb.nonNullable.group({
    substitutionId: ['', Validators.required],
    description: '',
    sendNotification: true,
  });
  readonly coaches$ = inject(EntityService).coaches$;

  constructor() {
    this.form.patchValue(inject(MAT_DIALOG_DATA), { emitEvent: false });
  }
}
