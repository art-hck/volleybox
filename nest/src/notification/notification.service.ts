import { Injectable } from '@nestjs/common';
import { Notification, NotificationDraft } from './model/notification';
import { NotificationGateway } from './notification.gateway';
import { User } from '../user/model/user';
import { NotificationRepository } from '../prisma/repo/notification.repository';
import { NotificationWebpush } from './notification.webpush';
import { TestNotification } from './notification-types/test-notification';

@Injectable()
export class NotificationService {
  constructor(
    private readonly gateway: NotificationGateway,
    private readonly repo: NotificationRepository,
    private readonly webpush: NotificationWebpush,
  ) {}

  async find(id: Notification['id']) {
    return this.repo.findUnique({ id });
  }

  async getByUserId(userId: User['id']) {
    return this.repo.findMany({ userId });
  }

  async push({ userId, ...data }: NotificationDraft) {
    const notification = await this.repo.create({ user: { connect: { id: userId } }, ...data });
    // if (await this.gateway.connections(notification.userId)) {
    await this.gateway.emit(notification.userId, 'notification', notification);
    if (notification.priority === 'high') {
      const url = notification.webPushLink?.concat(`?${new URLSearchParams({ markNotificationAsRead: notification.id })}`);
      await this.webpush.push(userId, {
        title: data.title,
        body: data.description,
        badge: '/mat-icons/badge.svg',
        requireInteraction: true,
        timestamp: +new Date(notification.date),
        actions: [],
        ...(notification.webPushLink ? { data: { onActionClick: { default: { operation: 'openWindow', url } } } } : {}),
        ...(notification.smallImage ? { icon: notification.smallImage } : {}),
        ...(notification.image ? { image: notification.image } : {}),
      });
    }
  }

  pushTest(userId: User['id']) {
    this.push(new TestNotification(userId));
  }

  async markAsRead(userId: User['id'], id: Notification['id']): Promise<Notification> {
    return this.repo.update(id, { unread: false });
  }
}
