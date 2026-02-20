import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '.prisma/client';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';
import { plainToInstance } from 'class-transformer';
import { Notification } from '../../notification/model/notification';

@Injectable()
export class NotificationRepository {
  constructor(private readonly db: PrismaService) {}

  async findUnique(where: Prisma.NotificationWhereUniqueInput): Promise<Notification> {
    const result = await this.db.notification.findUnique({ include: { user: true }, where });
    if (!result) throw new NotFoundException(`Notification with params ${JSON.stringify(where)} not found`);
    return plainToInstance(Notification, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }

  async findMany(where: Prisma.NotificationWhereInput): Promise<Notification[]> {
    const result = await this.db.notification.findMany({ where, orderBy: { date: 'desc' } });
    return result.map(item => plainToInstance(Notification, this.db.sanitizeNulls(item), { excludeExtraneousValues: true }));
  }

  async create(data: Prisma.NotificationCreateInput): Promise<Notification> {
    const result = await this.db.notification.create({ include: { user: true }, data });
    return plainToInstance(Notification, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }

  async update(id: Notification['id'], data: Prisma.NotificationUpdateInput): Promise<Notification> {
    const result = await this.db.notification.update({ include: { user: true }, data, where: { id } });
    return plainToInstance(Notification, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }
}
