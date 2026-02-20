import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MatModule } from '../../../common/module/mat.module';
import { MatDialogTemplateDirective } from '../../../common/directive/mat-dialog-template.directive';
import { Router } from '@angular/router';

@Component({
  selector: 'app-event-rate',
  standalone: true,
  imports: [MatModule, MatDialogTemplateDirective],
  templateUrl: './event-rate.component.html',
  styleUrl: './event-rate.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class EventRateComponent {
  readonly router = inject(Router);
  readonly rate = new FormControl<number | null>(null, Validators.required);
  showTextarea = false;
  submit = false;
}
