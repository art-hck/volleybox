import { ChangeDetectionStrategy, Component, DestroyRef, inject, viewChild } from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  debounceTime,
  filter,
  map,
  Observable,
  of,
  ReplaySubject,
  shareReplay,
  switchMap,
  takeWhile,
  timer
} from 'rxjs';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { intervalToDuration } from 'date-fns';
import { A11yModule } from '@angular/cdk/a11y';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from './auth.service';
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { PhoneControlComponent } from '../../common/component/phone-control/phone-control.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CodeControlComponent } from '../../common/component/code-control/code-control.component';
import { MatDialogTemplateDirective } from '../../common/directive/mat-dialog-template.directive';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ObjectKeysPipe } from '../../common/pipe/object-keys.pipe';
import { MatModule } from '../../common/module/mat.module';
import { LocalstorageService } from '../../common/service/localstorage.service';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatModule, RouterModule, A11yModule, PhoneControlComponent, CodeControlComponent, MatDialogTemplateDirective, ObjectKeysPipe],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthComponent {
  readonly #fb = inject(FormBuilder);
  readonly #duration = 60;
  readonly #startTimer$ = new ReplaySubject<void>(1);
  readonly #destroyRef = inject(DestroyRef);
  readonly #snackBar = inject(MatSnackBar);
  readonly #catchError = <T>() => catchError<T, Observable<null>>((e: HttpErrorResponse) => {
    switch (e.status) {
      case HttpStatusCode.Gone:
        this.form.controls.code.reset();
        this.form.controls.code.setErrors({ expiredCode: true });
        break;
      case HttpStatusCode.Unauthorized:
        this.form.controls.code.reset();
        this.form.controls.code.setErrors({ invalidCode: true });
        break;
      case HttpStatusCode.TooManyRequests:
        this.form.controls.phone.setErrors({ tooManyRequests: true });
        this.form.controls.code.setErrors({ tooManyRequests: true });
        break;
    }
    return of(null);
  });

  readonly timer$ = this.#startTimer$.pipe(
    switchMap(() => timer(0, 1000).pipe(takeWhile(v => v <= this.#duration))),
    map(v => intervalToDuration({ start: v * 1000, end: this.#duration * 1000 })),
    map(({ minutes, seconds }) => [`${minutes ?? 0}`, `${seconds ?? 0}`].map(v => v.padStart(2, "0")).join(":")),
    shareReplay(1)
  );

  readonly step$ = new BehaviorSubject<'phone' | 'code'>('phone');
  readonly form = this.#fb.nonNullable.group({
    phone: ['', [Validators.required, Validators.pattern(/^.?\d{3}.?.?\d{3}.?\d{2}.?\d{2}$/)]],
    code: ['', [Validators.required, Validators.minLength(4)]]
  });
  readonly router = inject(Router);
  readonly authService = inject(AuthService);
  readonly #matSnackBar = inject(MatSnackBar);
  readonly #storage = inject(LocalstorageService);
  readonly #dialog = inject(MatDialog);
  readonly phoneInput = viewChild<PhoneControlComponent>('phoneInput');

  constructor() {
    this.form.valueChanges.pipe(
      debounceTime(500),
      filter(() => this.form.valid),
      switchMap(() => this.authService.signIn(this.form.getRawValue()).pipe(this.#catchError())),
      filter(Boolean),
      takeUntilDestroyed()
    ).subscribe(() => {
      this.router.navigate([{ outlets: { modal: null } }]).then(() => {
        // if (this.#storage.getItem('firstAuth') !== '0') {
        //   this.#dialog.open(WelcomeComponent, { width: '800px', autoFocus: false });
        //   this.#storage.setItem('firstAuth', "0");
        // } else {
          this.#matSnackBar.open('Успешная авторизация', '', { duration: 1000, verticalPosition: 'top' });
        // }
      });
    });
  }


  sendCode() {
    const phoneControl = this.form.controls.phone;
    const phoneEl = this.phoneInput();
    phoneControl.updateValueAndValidity();
    if (phoneEl) phoneEl.submitted = true;


    if (phoneControl.invalid) return;

    if (this.step$.getValue() === 'phone' && phoneControl.pristine) {
      this.step$.next('code');
      return;
    }

    this.authService.sendCode({ phone: phoneControl.value }).pipe(this.#catchError(), takeUntilDestroyed(this.#destroyRef)).subscribe((e) => {
      if (e) {
        this.step$.next('code');
        this.#snackBar.open(e.value, 'ОК', { verticalPosition: "top", duration: 5000 });
        phoneControl.markAsPristine({ emitEvent: false });
        this.#startTimer$.next();
      }
    });
  }

  cancel() {
    this.authService.cancelAuth$.next();
    this.router.navigate([{ outlets: { modal: null } }]);
  }
}
