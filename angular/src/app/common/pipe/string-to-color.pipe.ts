import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'stringToColor'
})
export class StringToColorPipe implements PipeTransform {
  readonly colors = [
    'var(--app-color-nick-1)',
    'var(--app-color-nick-2)',
    'var(--app-color-nick-3)',
    'var(--app-color-nick-4)',
    'var(--app-color-nick-5)',
    'var(--app-color-nick-6)',
    'var(--app-color-nick-7)',
    'var(--app-color-nick-8)',
    'var(--app-color-nick-9)',
    'var(--app-color-nick-10)',
    'var(--app-color-nick-11)',
    'var(--app-color-nick-12)',
    // '#3f51b5',
    // '#e91e63',
    // '#9c27b0',
    // '#ff9800',
    // '#8bc34a',
    // '#00bcd4',
  ];

  transform(string: string): string {
    return this.colors[string.split("").map(char => +char.charCodeAt(0)).reduce((a, b) => a + b, 0) % this.colors.length];
  }
}
