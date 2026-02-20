import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardActions, MatCardContent } from '@angular/material/card';
import { MatDialogClose } from '@angular/material/dialog';

@Component({
  selector: 'app-event-modal-success',
  standalone: true,
  imports: [
    MatButton,
    MatCard,
    MatCardActions,
    MatCardContent,
    MatDialogClose
  ],
  templateUrl: './event-modal-success.component.html',
  styleUrl: './event-modal-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EventModalSuccessComponent {

}
