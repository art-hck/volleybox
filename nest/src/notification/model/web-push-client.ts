import { PushSubscription } from 'web-push';
import { Uuid } from '../../prisma/model/uuid';

export class WebPushClient {
  id!: Uuid;
  userId!: Uuid;
  subscription!: PushSubscription;
  agent!: string;
  hash!: string;
}
