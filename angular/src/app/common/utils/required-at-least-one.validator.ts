import { AbstractControl, ValidatorFn, Validators } from '@angular/forms';

type Path = Parameters<typeof AbstractControl.prototype.get>[0];

export const requiredAtLeastOne = (paths: Path[]): ValidatorFn => (c: AbstractControl) => {
  paths.map(path => c.root.get(path)).filter(v => !!v).forEach((c, _, arr) => {
    if (!arr.some(c => c.value)) c.addValidators(Validators.required);
    else if (!c?.value) c.removeValidators(Validators.required);
    c.updateValueAndValidity({ onlySelf: true });
  });
  return null;
};
