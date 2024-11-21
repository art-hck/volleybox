import { Pipe, PipeTransform } from '@angular/core';
import { isThisWeek } from 'date-fns';

@Pipe({
  name: 'isThisWeek',
  standalone: true
})
export class IsThisWeekPipe implements PipeTransform {

  transform(value?: string | Date): boolean {
    return !!value && isThisWeek(value);
  }

}
