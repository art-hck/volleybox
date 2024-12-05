import { Pipe, PipeTransform } from '@angular/core';
import { differenceInDays } from 'date-fns';

@Pipe({
  name: 'differenceInDays',
  standalone: true
})
export class IsTodayPipe implements PipeTransform {

  transform(value: string | Date): number {
    return Math.abs(differenceInDays(value, new Date()));
  }

}
