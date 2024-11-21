import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogTemplateDirective } from '../../common/directive/mat-dialog-template.directive';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { PriceService } from '../price/price.service';
import { MatModule } from '../../common/module/mat.module';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MatModule, MatDialogTemplateDirective],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileComponent {
  readonly router = inject(Router);
  readonly authService = inject(AuthService);
  readonly priceService = inject(PriceService);
  readonly user$ = this.authService.user$;
  readonly userSubscriptions$ = this.priceService.list();


  signOut() {
    this.router.navigate([{ outlets: { modal: null } }]).then(() => {
      this.authService.signOut();
    });
  }
}
