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
import { PlaceModule } from './place/place.module';
import { SkillModule } from './skill/skill.module';
import { TeamModule } from './team/team.module';

@Module({
  imports: [
    ScheduleModule,
    NotificationModule,
    AuthModule,
    SubscriptionModule,
    UserModule,
    PlaceModule,
    SkillModule,
    TeamModule,
    PrismaModule,
    NestScheduleModule.forRoot(),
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
