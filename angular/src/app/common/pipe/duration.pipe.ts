import { Pipe, PipeTransform } from '@angular/core';
import { formatDistanceStrict, FormatDistanceStrictOptions } from 'date-fns';

@Pipe({
  name: 'duration',
  standalone: true,
})
export class DurationPipe implements PipeTransform {
  transform(
    from: string | Date,
    to: string | Date,
    format?: FormatDistanceStrictOptions,
  ): string {
    return formatDistanceStrict(from, to, format);
  }
}
