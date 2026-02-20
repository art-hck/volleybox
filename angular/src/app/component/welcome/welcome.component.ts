import { ChangeDetectionStrategy, Component, DestroyRef, inject, viewChild } from '@angular/core';
import { MatModule } from '../../common/module/mat.module';
import { MatDialogTemplateDirective } from '../../common/directive/mat-dialog-template.directive';
import { Router, RouterLink } from '@angular/router';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { User } from '@nest/src/user/model/user';
import { sub } from 'date-fns';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { UserService } from '../../common/service/user.service';
import { typedFormGroup } from '../../common/utils/typed-form-group';
import { InputNumberDirective } from '../../common/directive/input-number.directive';
import { KeyValuePipe } from '@angular/common';
import { gameRoles } from '../../common/model/game-roles';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [MatModule, MatStepperModule, MatDialogTemplateDirective, MatDatepickerModule, ReactiveFormsModule, RouterLink, InputNumberDirective, KeyValuePipe],
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.scss',
  providers: [provideNativeDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export default class WelcomeComponent {
  readonly stepper = viewChild.required<MatStepper>('stepper');
  readonly router = inject(Router);
  readonly #fb = inject(FormBuilder).nonNullable;
  readonly #destroyRef = inject(DestroyRef);
  readonly #userService = inject(UserService);
  readonly startAt = sub(new Date(), { years: 18 });
  readonly gameRoles = gameRoles;
  readonly noSort = () => 0;
  readonly form = this.#fb.group(typedFormGroup<Partial<User>>({
    name: ['', [Validators.required]],
    birthDate: [],
    experience: [],
    gameRoles: [],
    height: [],
  }));

  constructor() {
    this.#userService.user$.pipe(filter(Boolean), takeUntilDestroyed()).subscribe(user => {
      this.form.patchValue(user);
    });
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    if (this.form.dirty) {
      this.#userService.updateUser(this.form.value).pipe(takeUntilDestroyed(this.#destroyRef))
        .subscribe(() => this.form.markAsPristine());
    }
    this.stepper().next();
  }

  close() {
    this.router.navigate(['', { outlets: { modal: null } }], { queryParamsHandling: 'preserve' });
  }
}
