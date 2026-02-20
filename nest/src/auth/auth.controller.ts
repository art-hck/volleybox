import { Body, Controller, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { RenewBody, SendCodeBody, SignInBody } from './model/http-requests';
import { TokenService } from './service/token.service';
import { CodeService } from './service/code.service';
import { UserService } from '../user/user.service';
import { Me } from '../user/model/user';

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
    return this.tokenService.sign(await this.userService.findByPhone(phone, Me).catch(() => this.userService.create(phone)));
  }

  @Post('renew')
  async renew(@Body() body: RenewBody) {
    return this.tokenService.renew(body.refresh_token);
  }
}
