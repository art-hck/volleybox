import { Pipe, PipeTransform } from '@angular/core';
import { isSameMonth } from 'date-fns';

@Pipe({
  name: 'isSameMonth',
  standalone: true
})
export class IsSameMonthPipe implements PipeTransform {

  transform(a?: string | Date, b?: string | Date): boolean {
    return !!a && !!b && isSameMonth(a, b);
  }

}
