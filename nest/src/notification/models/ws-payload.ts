import { Notification } from './notification';

export interface WsPayload<T extends keyof WsPayloadTypes = keyof WsPayloadTypes> {
  event: T;
  message: WsPayloadTypes[T];
}

export interface WsPayloadTypes {
  notification: Notification;
  foo: string;
}
