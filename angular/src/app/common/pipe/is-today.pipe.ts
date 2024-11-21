import { Pipe, PipeTransform } from '@angular/core';
import { isToday } from 'date-fns';

@Pipe({
  name: 'isToday',
  standalone: true
})
export class IsTodayPipe implements PipeTransform {

  transform(value?: string | Date): boolean {
    return !!value && isToday(value);
  }

}
