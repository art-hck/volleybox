import { Notification } from './notification';
import { User } from '../../user/model/user';
import { Event } from '../../schedule/model/event';

export interface WsPayload {
  notification: Notification;
  error: Error;
  signToEvent: { user: User; event: Event };
}
