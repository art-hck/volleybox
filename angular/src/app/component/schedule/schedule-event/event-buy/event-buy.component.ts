import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatModule } from '../../../../common/module/mat.module';

@Component({
  selector: 'app-event-buy',
  standalone: true,
  imports: [
    MatModule,
    RouterLink,
    ReactiveFormsModule
  ],
  templateUrl: './event-buy.component.html',
  styleUrl: './event-buy.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventBuyComponent {
  readonly price = new FormControl();
}
