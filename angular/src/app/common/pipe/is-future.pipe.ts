import { Pipe, PipeTransform } from '@angular/core';
import { isFuture } from 'date-fns';

@Pipe({
  name: 'isFuture',
  standalone: true
})
export class IsFuturePipe implements PipeTransform {

  transform(value?: string | Date): boolean {
    return !!value && isFuture(value);
  }

}
