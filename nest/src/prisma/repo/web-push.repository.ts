import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma, WebPushClient as PrismaWebPushClient } from '.prisma/client';
import { plainToInstance } from 'class-transformer';
import { User } from '../../user/model/user';
import { PushSubscription } from 'web-push';
import { WebPushClient } from '../../notification/model/web-push-client';

@Injectable()
export class WebPushRepository {
  constructor(private readonly db: PrismaService) {}

  async deleteWebPushClient(hash: WebPushClient['hash']): Promise<PrismaWebPushClient> {
    return this.db.webPushClient.delete({ where: { hash } });
  }

  async linkWebPush(
    subscription: PushSubscription | any,
    userId: User['id'],
    hash: WebPushClient['hash'],
    agent?: WebPushClient['agent'],
  ): Promise<PrismaWebPushClient> {
    return this.db.webPushClient.upsert({
      create: { subscription, userId, hash, agent },
      update: { subscription },
      where: { userId, hash },
    });
  }

  async findManyWebPushClients(where: Prisma.WebPushClientWhereInput): Promise<WebPushClient[]> {
    const result = await this.db.webPushClient.findMany({ where });
    return result.map(item => plainToInstance(WebPushClient, item));
  }
}
