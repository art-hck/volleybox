import { User } from '../../user/model/user';
import { Expose } from 'class-transformer';
import { Uuid } from '../../prisma/model/uuid';

export class Notification {
  @Expose() id!: Uuid;
  @Expose() userId!: User['id'];
  @Expose() title!: string;
  @Expose() description!: string;
  @Expose() icon!: string; // Иконка в колокольчике
  @Expose() unread!: boolean; // Флаг прочтения
  @Expose() date!: Date;
  @Expose() routerLink: any;
  @Expose() priority!: 'low' | 'high';
  @Expose() image?: string; // Изображение для вебпуш нотификации
  @Expose() smallImage?: string; // Маленькое изображение для вебпуш нотификации
  @Expose() webPushLink?: string; // Маленькое изображение для вебпуш нотификации
}

export type NotificationDraft = Omit<Notification, 'id' | 'unread' | 'date'>;
