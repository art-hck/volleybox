import { Transform } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';
import { TZDate } from '@date-fns/tz';

export class ScheduleRequestTdo {
  @IsNotEmpty()
  @Transform(({ value }) => new TZDate(value).withTimeZone('Europe/Moscow'))
  dateFrom!: Date;

  @IsNotEmpty()
  @Transform(({ value }) => new TZDate(value).withTimeZone('Europe/Moscow'))
  dateTo!: Date;

  [key: string]: any;
}
