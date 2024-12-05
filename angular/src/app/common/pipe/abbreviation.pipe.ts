import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'abbreviation',
  standalone: true
})
export class AbbreviationPipe implements PipeTransform {

  transform(value: string, letters = 2): string {
    return value.split(' ').map(n => n[0]).slice(0, letters).join('');
  }

}
