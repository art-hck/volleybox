import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import * as webpush from 'web-push';

import * as vapid from './json/vapid.json';
import { android, chrome } from './json/chrome.cred.json';
import { NotificationService } from './notification.service';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { TokenPayload } from '../auth/service/token.service';
import { notifications } from './mock/notifications';
import { AuthGuard } from '../auth/guard/auth.guard';

@Controller('api/notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {
    webpush.setVapidDetails('mailto:foo@bar.ru', vapid.publicKey, vapid.privateKey);
  }

  @Get() notifications(@Token() token?: TokenPayload) {
    return token?.user.id ? this.notificationService.getByUserId(token?.user.id) : [];
  }

  // @TODO: remove
  @Get('all') all() {
    return notifications;
  }

  @UseGuards(AuthGuard)
  @Post(':id/read')
  async read(@Param('id') id: string, @Token() token: TokenPayload) {
    await this.notificationService.markAsRead(token.user.id, id);
  }

  @Get('send/chrome')
  sendChrome() {
    return webpush.sendNotification(chrome, this.getNotification());
  }

  @Get('send/android')
  sendAndroid() {
    return webpush.sendNotification(android, this.getNotification());
  }

  private getNotification(): string {
    const notification: Partial<Notification> & {
      image: string;
      timestamp: number;
      actions: Record<string, string>[];
    } = {
      title: 'Замена тренера!',
      body: 'В связи с проведением игры у команды OxyGen тренировку на которую вы записаны проведёт Андрей Котов',
      icon: '/freepik__make-a-logo-volleyball-deepblueyellow-ball-in-the-__6694.jpeg',
      badge: '/mat-icons/badge.svg',
      image: '/karusel_rimskaia.webp',
      requireInteraction: true,
      timestamp: +new Date() - 1000 * 60 * 4,
      // tag: "Notify",
      actions: [
        // {action: "foo", title: "Profile"},
      ],
      data: {
        onActionClick: {
          default: { operation: 'openWindow', url: '/schedule/5611482a2b986' },
          // foo: {"operation": "navigateLastFocusedOrOpen", "url": "/(modal:profile)"},
        },
      },
    };

    return JSON.stringify({ notification });
  }
}
