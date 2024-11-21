import { Pipe, PipeTransform } from '@angular/core';
import { add, Duration, isAfter } from 'date-fns';

@Pipe({
  name: 'isAfter',
  standalone: true
})
export class IsAfterPipe implements PipeTransform {

  transform(value: string | Date, duration: Duration): boolean {
    return isAfter(value, add(new Date(), duration));
  }

}
