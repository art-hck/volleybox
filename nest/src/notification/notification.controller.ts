import { Body, Controller, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { PushSubscription } from 'web-push';
import { NotificationService } from './notification.service';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { AuthGuard } from '../auth/guard/auth.guard';
import { TokenPayload } from '../auth/model/token-payload';
import { NotificationWebpush } from './notification.webpush';
import { Notification } from './model/notification';
import { User } from '../user/model/user';

@Controller('api/notification')
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly notificationWebpush: NotificationWebpush,
  ) {}

  @Get() notifications(@Token() token?: TokenPayload) {
    return token ? this.notificationService.getByUserId(token.user.id) : [];
  }

  @UseGuards(AuthGuard)
  @Post(':id/read')
  async read(@Param('id') id: Notification['id'], @Token() { user }: TokenPayload) {
    await this.notificationService.markAsRead(user.id, id);
  }

  @UseGuards(AuthGuard)
  @Put('webPushLink')
  async webPushLink(@Body() subscription: PushSubscription, @Token() { user }: TokenPayload, @Req() req: Request): Promise<void> {
    return this.notificationWebpush.linkWebPush(subscription, user.id, req.headers['user-agent']);
  }

  @Get('send/:id')
  testNotificationToUser(@Param('id') userId: User['id']) {
    return this.notificationService.pushTest(userId);
  }
}
