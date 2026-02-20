import { Directive, effect, inject, input, OnDestroy, output, TemplateRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IS_INITIAL_ROUTING } from '../token/previous-route.token';

@Directive({
  selector: 'ng-template[appOpenMatDialogFromTemplate]',
  standalone: true,
  exportAs: 'dialogDirective'
})
export class MatDialogTemplateDirective implements OnDestroy {

  readonly #template = inject(TemplateRef);
  readonly #isInitialRoute = inject(IS_INITIAL_ROUTING);
  readonly #dialog = inject(MatDialog);
  readonly width = input('400px');
  readonly className = input<string>('');
  readonly close = output();
  readonly dialogRef = this.#dialog.open(this.#template, {
    width: this.width(),
    panelClass: 'app-responsive-modal',
    backdropClass: ['app-responsive-backdrop', ...(this.#isInitialRoute() ? ['app-responsive-backdrop-no-transition'] : [])],
    closeOnNavigation: false,
    ...(this.#isInitialRoute() ? { enterAnimationDuration: 0 } : {})
  });

  constructor() {
    this.dialogRef.afterClosed().pipe(takeUntilDestroyed()).subscribe(() => this.close.emit());

    effect(() => this.dialogRef.updateSize(this.width()));
    effect(() => this.dialogRef.addPanelClass(this.className()));
  }

  ngOnDestroy() {
    this.dialogRef.close();
  }
}
