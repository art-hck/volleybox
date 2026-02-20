import { EventTemplate } from '../model/event-template';
import { Options } from 'rrule';
import { IsNotEmpty } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { TZDate } from '@date-fns/tz';
import { endOfDay } from 'date-fns';

export class Rule implements Partial<Options> {
  @IsNotEmpty()
  freq!: Options['freq'];
  @IsNotEmpty()
  @Transform(({ value }) => new TZDate(value).withTimeZone('Europe/Moscow'))
  dtstart!: Exclude<Options['dtstart'], null>;
  count?: Options['count'];
  @Transform(({ value }) => (value ? endOfDay(new TZDate(value).withTimeZone('Europe/Moscow')) : undefined))
  until?: Options['until'];
  byweekday?: Options['byweekday'];
  bymonth?: Options['bymonth'];
}

export class ScheduleCreateRequest {
  @IsNotEmpty()
  template!: Omit<EventTemplate, 'id'>;
  @IsNotEmpty()
  @Type(() => Rule)
  rule!: Rule;
}
