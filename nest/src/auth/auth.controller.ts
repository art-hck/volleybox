import { Body, Controller, Get, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { RenewBody, SendCodeBody, SignInBody } from './models/http-requests';
import { TokenService } from './service/token.service';
import { CodeService } from './service/code.service';
import { UserService } from '../user/service/user.service';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly userService: UserService,
    private readonly codeService: CodeService,
    private readonly tokenService: TokenService,
  ) {}

  @Post('sendCode')
  @UsePipes(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
  async auth(@Body() { phone }: SendCodeBody) {
    return this.codeService.send(phone);
  }

  @Post('signIn')
  @UsePipes(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
  async signIn(@Body() { code, phone }: SignInBody) {
    await this.codeService.verify(phone, code);
    const user = (await this.userService.findByPhone(phone)) ?? (await this.userService.create(phone));

    return this.tokenService.sign(user);
  }

  @Post('renew')
  async renew(@Body() body: RenewBody) {
    return this.tokenService.renew(body.refresh_token);
  }

  @Get('codes')
  async codes() {
    return this.codeService.codes;
  }
}
