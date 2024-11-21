import { MaxDate, ValidateIf } from 'class-validator';
import { add, sub } from 'date-fns';

export class Code {
  phone!: string;
  value!: string;
  expired!: Date;

  attempt!: number;
  @ValidateIf(({ attempt }: Code) => {
    return attempt > 4;
  })
  @MaxDate(() => sub(new Date(), { minutes: 5 }), {
    message: ({ value }) => `Too many requests. Blocked until ${add(value, { seconds: 5 })}`,
  })
  lastAttempt!: Date;
}
