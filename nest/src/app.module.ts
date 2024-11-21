import { Module } from '@nestjs/common';
import { ScheduleModule } from './schedule/schedule.module';
import { NotificationModule } from './notification/notification.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { SubscriptionModule } from './subscription/subscription.module';
import { APP_GUARD } from '@nestjs/core';
import { TokenGuard } from './auth/guard/token.guard';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ScheduleModule,
    NotificationModule,
    AuthModule,
    SubscriptionModule,
    UserModule,
    ConfigModule.forRoot({
      envFilePath: '../.env',
      isGlobal: true,
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: TokenGuard,
    },
  ],
})
export class AppModule {}
