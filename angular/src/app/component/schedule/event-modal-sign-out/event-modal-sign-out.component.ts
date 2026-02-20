import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatModule } from '../../../common/module/mat.module';

@Component({
  selector: 'app-event-modal-sign-out',
  standalone: true,
  imports: [MatModule],
  templateUrl: './event-modal-sign-out.component.html',
  styleUrl: './event-modal-sign-out.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventModalSignOutComponent {

}
