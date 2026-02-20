import { GoneException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { add, isPast } from 'date-fns';
import { SMSRu } from 'node-sms-ru';
import { UnauthorizedException } from '@nestjs/common/exceptions/unauthorized.exception';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { Code } from '../model/code';
import { User } from '../../user/model/user';

@Injectable()
export class CodeService {
  readonly codes: Code[] = [];

  constructor(private readonly smsRu: SMSRu) {}

  async findIndexByPhone(phone: User['phone']) {
    return this.codes.findIndex(c => c.phone === phone);
  }

  async remove(i: number) {
    this.codes.splice(i, 1);
  }

  async send(phone: User['phone']) {
    const code = await this.upsert(phone);
    return code;
    return this.smsRu.sendSms({
      to: phone,
      msg: `Код для входа ${code}`,
      test: true,
    });
  }

  async upsert(phone: User['phone']) {
    const i = await this.findIndexByPhone(phone);

    const code = {
      phone,
      value: (Math.random() * 9999).toFixed(0).padStart(4, '0'),
      expired: add(new Date(), { minutes: 3 }),
      attempt: this.codes[i]?.attempt + 1 || 1,
      lastAttempt: new Date(),
    };

    const codeErrors = await validate(plainToInstance(Code, code));
    const lastAttemptError = codeErrors.find(c => c.property === 'lastAttempt');
    if (lastAttemptError?.constraints) {
      throw new HttpException(lastAttemptError.constraints['maxDate'], HttpStatus.TOO_MANY_REQUESTS);
    }

    if (i === -1) this.codes.push(code);
    else this.codes[i] = code;
    return code;
  }

  async verify(phone: User['phone'], codeValue: Code['value']) {
    const i = await this.findIndexByPhone(phone);
    if (!this.codes[i] || this.codes[i].value !== codeValue) throw new UnauthorizedException();
    if (isPast(this.codes[i].expired)) throw new GoneException();
    await this.remove(i);

    return true;
  }
}
