import { ForbiddenException, Injectable } from '@nestjs/common';
import { Notification } from './models/notification';
import { notifications } from './mock/notifications';
import { NotificationGateway } from './notification.gateway';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';
import { User } from '../user/models/user';

@Injectable()
export class NotificationService {
  constructor(private readonly authGateway: NotificationGateway) {}

  async find(id: Notification['id']) {
    const notification = notifications.find(n => n.id === id);
    if (!notification) throw new NotFoundException();
    return notification;
  }

  async getByUserId(userId: User['id']) {
    return notifications.filter(n => n.userId === userId);
  }

  push(notification: Omit<Notification, 'id' | 'unread'>) {
    const message = {
      id: Math.random().toString(16).slice(2),
      unread: true,
      ...notification,
    };
    notifications.unshift(message);
    this.authGateway.send(message.userId, { event: 'notification', message });
  }

  pushWelcome(userId: User['id']) {
    this.push({
      userId: userId,
      title: 'Вперёд, к новым достижениям!',
      description: 'Тут небольшой гайд как у нас всё устроено :) Не стесняйся писать нам в telegram!',
      icon: 'emoji_events',
      routerLink: [{ outlets: { modal: ['welcome'], sidebar: null } }],
    });
  }

  async markAsRead(userId: User['id'], id: Notification['id']) {
    const notification = await this.find(id);
    if (notification.userId !== userId) throw new ForbiddenException();
    notification.unread = false;
  }
}
