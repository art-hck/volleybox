import { AsyncValidator, FormControlState, Validators } from '@angular/forms';

type Data<T> = {
  [P in keyof T]: [(T[P] | FormControlState<T[P]>)?, (Validators | Validators[])?, (AsyncValidator | AsyncValidator[])?]
};
export const typedFormGroup = <T extends object>(data: Data<T>): T => data as T;
