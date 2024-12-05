import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ScheduleRepository } from './repo/schedule.repository';
import { SubscriptionRepository } from './repo/subscription.repository';
import { UserRepository } from './repo/user.repository';
import { NotificationRepository } from './repo/notification.repository';
import { SeedCommand } from './cmd/seed.command';

@Global()
@Module({
  providers: [PrismaService, ScheduleRepository, SubscriptionRepository, UserRepository, NotificationRepository, SeedCommand],
  exports: [PrismaService, ScheduleRepository, SubscriptionRepository, UserRepository, NotificationRepository],
})
export class PrismaModule {}
