import { Injectable } from '@nestjs/common';
import { User } from '../user/model/user';
import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';
import { PushSubscription } from 'web-push';
import { WebPushNotification } from './model/web-push-notification';
import { WebPushClient } from './model/web-push-client';
import { WebPushRepository } from '../prisma/repo/web-push.repository';

@Injectable()
export class NotificationWebpush {
  readonly #VAPID_PUBLICKEY = this.configService.get('VAPID_PUBLICKEY');
  readonly #VAPID_PRIVATEKEY = this.configService.get('VAPID_PRIVATEKEY');

  constructor(
    private readonly configService: ConfigService,
    private readonly repo: WebPushRepository,
  ) {
    webpush.setVapidDetails('mailto:foo@bar.ru', this.#VAPID_PUBLICKEY, this.#VAPID_PRIVATEKEY);
  }

  async linkWebPush(subscription: PushSubscription, userId: User['id'], agent?: WebPushClient['agent']): Promise<void> {
    await this.repo.linkWebPush(subscription, userId, subscription.keys.auth, agent);
  }

  async push(userId: User['id'], notification: WebPushNotification) {
    const clients = await this.repo.findManyWebPushClients({ userId });
    clients.forEach(({ subscription, hash }) => {
      webpush.sendNotification(subscription, JSON.stringify({ notification })).catch(() => this.repo.deleteWebPushClient(hash));
    });
  }
}
