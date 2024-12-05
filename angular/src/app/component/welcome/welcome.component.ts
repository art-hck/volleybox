import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { MatModule } from '../../common/module/mat.module';
import { MatDialogTemplateDirective } from '../../common/directive/mat-dialog-template.directive';
import { Router, RouterLink } from '@angular/router';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { AutoTabInputDirective } from '../../common/directive/auto-tab-input.directive';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { User } from '@nest/src/user/model/user';
import { sub } from 'date-fns';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { UserService } from '../../common/service/user.service';

type Form = {
  [Property in keyof Partial<User>]: unknown;
};

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [MatModule, MatStepperModule, MatDialogTemplateDirective, MatDatepickerModule, AutoTabInputDirective, ReactiveFormsModule, RouterLink],
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.scss',
  providers: [provideNativeDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WelcomeComponent {
  readonly stepper = viewChild.required<MatStepper>('stepper');
  readonly router = inject(Router);
  readonly #fb = inject(FormBuilder);
  readonly #userService = inject(UserService);
  readonly startAt = sub(new Date(), { years: 18 });
  readonly form = this.#fb.group<Form>({
    name: ['', [Validators.required]],
    birthDate: [''],
    experience: [''],
    gameRoles: [[]],
    height: [''],
  });

  constructor() {
    this.#userService.user$.pipe(filter(Boolean), takeUntilDestroyed()).subscribe(user => {
      this.form.patchValue(user);
    });
  }


  submit() {
    this.form.markAllAsTouched();
    if(this.form.invalid) return;
    this.stepper().next();
  }

  close() {
    this.router.navigate(['', { outlets: { modal: null } }], {queryParamsHandling: 'preserve'});
  }
}
