import { Module } from '@nestjs/common';
import { ScheduleModule } from './schedule/schedule.module';
import { NotificationModule } from './notification/notification.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { SubscriptionModule } from './subscription/subscription.module';
import { APP_GUARD } from '@nestjs/core';
import { TokenGuard } from './auth/guard/token.guard';
import { UserModule } from './user/user.module';
import { ScheduleModule as NestScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ScheduleModule,
    NotificationModule,
    AuthModule,
    SubscriptionModule,
    UserModule,
    NestScheduleModule.forRoot(),
    ConfigModule.forRoot({
      envFilePath: '../.env',
      isGlobal: true,
    }),
    PrismaModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: TokenGuard,
    },
  ],
})
export class AppModule {}
