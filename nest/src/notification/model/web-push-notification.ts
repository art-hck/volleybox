export type WebPushNotification = Partial<Notification> & {
  image?: string;
  timestamp?: number;
  actions?: Record<string, string>[];
};
