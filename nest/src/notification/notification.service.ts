import { ForbiddenException, Injectable } from '@nestjs/common';
import { Notification } from './model/notification';
import { NotificationGateway } from './notification.gateway';
import { User } from '../user/model/user';
import { NotificationRepository } from '../prisma/repo/notification.repository';

@Injectable()
export class NotificationService {
  constructor(
    private readonly gateway: NotificationGateway,
    private readonly repo: NotificationRepository,
  ) {}

  async find(id: Notification['id']) {
    return this.repo.findUnique({ id });
  }

  async getByUserId(userId: User['id']) {
    return this.repo.findMany({ userId });
  }

  async push({ userId, ...data }: Omit<Notification, 'id' | 'unread' | 'date'>) {
    const notification = await this.repo.create({
      user: { connect: { id: userId } },
      ...data,
    });

    this.gateway.emit(notification.userId, 'notification', notification);
  }

  pushWelcome(userId: User['id']) {
    this.push({
      userId,
      title: 'Вперёд, к новым достижениям!',
      description: 'Тут небольшой гайд как у нас всё устроено :) Не стесняйся писать нам в telegram!',
      icon: 'emoji_events',
      routerLink: ['', { outlets: { modal: ['welcome'] } }],
    });
  }

  async markAsRead(userId: User['id'], id: Notification['id']) {
    const notification = await this.find(id);
    if (notification.userId !== userId) throw new ForbiddenException();
    notification.unread = false;
  }
}
