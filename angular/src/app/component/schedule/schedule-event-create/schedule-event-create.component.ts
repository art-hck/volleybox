import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatModule } from '../../../common/module/mat.module';
import { NgTemplateOutlet } from '@angular/common';
import { ObjectKeysPipe } from '../../../common/pipe/object-keys.pipe';
import { PhoneControlComponent } from '../../../common/component/phone-control/phone-control.component';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';

@Component({
  selector: 'app-schedule-event-create',
  standalone: true,
  imports: [MatModule, NgTemplateOutlet, ObjectKeysPipe, PhoneControlComponent, ReactiveFormsModule, MatDatepickerModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './schedule-event-create.component.html',
  styleUrl: './schedule-event-create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScheduleEventCreateComponent {
  readonly range = new FormGroup({
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });
}
