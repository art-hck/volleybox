import { Pipe, PipeTransform } from '@angular/core';
import { add, Duration } from 'date-fns';

@Pipe({
  name: 'addToDate',
  standalone: true
})
export class AddToDatePipe implements PipeTransform {

  transform(value: string | Date, duration: Duration): Date {
    return add(value, duration);
  }

}
