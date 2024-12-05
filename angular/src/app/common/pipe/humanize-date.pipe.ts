import { inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';
import { getDay, isThisWeek, isToday, isTomorrow, isYesterday } from 'date-fns';

@Pipe({
  name: 'humanizeDate',
  standalone: true,
})
export class HumanizeDatePipe implements PipeTransform {
  #datePipe = new DatePipe(inject(LOCALE_ID));
  #weekDays = [
    'в воскресенье',
    'в понедельник',
    'во вторник',
    'в среду',
    'в четверг',
    'в пятницу',
    'в субботу'
  ];

  transform(date?: Date | string | number, format?: string, timezone?: string, locale?: string): string | null {
    if (!date) return null;
    if (isYesterday(date)) return 'вчера';
    if (isToday(date)) return 'сегодня';
    if (isTomorrow(date)) return 'завтра';
    if (isThisWeek(date)) return this.#weekDays[getDay(date)];
    return this.#datePipe.transform(date, format, timezone, locale);
  }
}
