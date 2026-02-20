import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { EventRepository } from './repo/event.repository';
import { SubscriptionRepository } from './repo/subscription.repository';
import { UserRepository } from './repo/user.repository';
import { NotificationRepository } from './repo/notification.repository';
import { SeedCommand } from './cmd/seed.command';
import { WebPushRepository } from './repo/web-push.repository';
import { UserSubscriptionRepository } from './repo/user-subscription.repository';

@Global()
@Module({
  providers: [
    PrismaService,
    EventRepository,
    SubscriptionRepository,
    UserSubscriptionRepository,
    UserRepository,
    NotificationRepository,
    WebPushRepository,
    SeedCommand,
  ],
  exports: [
    PrismaService,
    EventRepository,
    SubscriptionRepository,
    UserSubscriptionRepository,
    UserRepository,
    NotificationRepository,
    WebPushRepository,
  ],
})
export class PrismaModule {}
