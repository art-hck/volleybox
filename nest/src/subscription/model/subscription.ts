import { Event } from '../../schedule/model/event';
import { Expose, Transform } from 'class-transformer';

export class SubscriptionBase {
  @Expose() amount!: number;
  @Expose() @Transform(({ obj: { eventTypes = [] } }) => (eventTypes as Event['type'][]).map(({ id }) => id)) eventTypeIds!: Event['type']['id'][];
}

export class Subscription extends SubscriptionBase {
  @Expose() id!: string;
  @Expose() title!: string; // Название абонемента
  @Expose() expiredDays!: number; // Срок действия абонемента
  @Expose() userLimit!: number; // Лимит учкастниов (только для информации)
  @Expose() price!: number; // Цена абонемента
  @Expose() icon!: string; // Иконка
  @Expose() popular?: boolean; // Флаг популярности
  @Expose() oldPrice?: number; // Старая цена
  @Expose() firstPrice?: number; // Цена на для нового пользователя
  @Expose() primary?: boolean; // Является ли абонемент основным
}
