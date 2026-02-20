import { Pipe, PipeTransform } from '@angular/core';
import { isTomorrow } from 'date-fns';

@Pipe({
  name: 'isTomorrow',
  standalone: true,
})
export class IsTomorrowPipe implements PipeTransform {
  transform(value?: string | Date): boolean {
    return !!value && isTomorrow(value);
  }
}
