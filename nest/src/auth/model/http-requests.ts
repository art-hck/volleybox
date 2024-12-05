import { IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class SendCodeBody {
  @IsNotEmpty()
  @Transform(({ value }) =>
    (value as string)
      .replace(/[\s\D]/g, '')
      .trim()
      .slice(-10),
  )
  phone!: string;
}

export class SignInBody extends SendCodeBody {
  @IsNotEmpty()
  code!: string;
}

export class RenewBody {
  @IsNotEmpty()
  refresh_token!: string;
}
