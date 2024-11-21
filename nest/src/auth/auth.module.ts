import { Global, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { SMSRuModule } from 'node-sms-ru/nestjs';
import { CodeService } from './service/code.service';
import { TokenService } from './service/token.service';
import { UserModule } from '../user/user.module';

@Global()
@Module({
  imports: [
    UserModule,
    SMSRuModule.forRoot({
      api_id: '3e0b3b09-6c2b-d064-79e5-a4029ee22d41',
    }),
  ],
  controllers: [AuthController],
  providers: [CodeService, TokenService],
  exports: [TokenService],
})
export class AuthModule {}
