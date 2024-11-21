import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { MatModule } from '../../common/module/mat.module';
import { MatDialogTemplateDirective } from '../../common/directive/mat-dialog-template.directive';
import { Router, RouterLink } from '@angular/router';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { AutoTabInputDirective } from '../../common/directive/auto-tab-input.directive';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AuthService } from '../auth/auth.service';
import { User } from '@nest/src/user/models/user';
import { sub } from 'date-fns';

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
  readonly #authService = inject(AuthService);
  readonly startAt = sub(new Date(), { years: 18 });
  readonly form = this.#fb.group<Form>({
    name: ['', [Validators.required]],
    birthDate: [''],
    experience: [''],
    gameRole: [[]],
    height: [''],
  });

  constructor() {
    console.log(this.#authService.getTokenPayload()?.user);
    this.form.valueChanges.subscribe(v => console.log(v));
    this.form.patchValue(this.#authService.getTokenPayload()?.user ?? {});
  }


  submit() {
    this.form.markAllAsTouched();
    if(this.form.invalid) return;
    this.stepper().next();
  }
}
