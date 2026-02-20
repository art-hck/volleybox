import { Global, Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { NotificationGateway } from './notification.gateway';
import { NotificationWebpush } from './notification.webpush';

@Global()
@Module({
  controllers: [NotificationController],
  providers: [NotificationService, NotificationGateway, NotificationWebpush],
  exports: [NotificationService, NotificationGateway],
})
export class NotificationModule {}
