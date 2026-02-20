import { Expose, Transform } from 'class-transformer';
import { EventType } from '../../schedule/model/event-type';
import { Uuid } from '../../prisma/model/uuid';

export class SubscriptionBase {
  @Expose() id!: Uuid;
  @Expose() title!: string; // Название абонемента
  @Expose() amount!: number; // Доступное количество занятий
  @Expose() icon!: string; // Иконка
  @Expose()
  @Transform(({ obj: { eventTypes = [] } }) => (eventTypes as EventType[]).map(({ id }) => id))
  eventTypeIds!: EventType['id'][];
}

export class Subscription extends SubscriptionBase {
  @Expose() expiredDays!: number; // Срок действия абонемента
  @Expose() userLimit!: number; // Лимит учкастниов (только для информации)
  @Expose() price!: number; // Цена абонемента
  @Expose() popular?: boolean; // Флаг популярности
  @Expose() oldPrice?: number; // Старая цена
  @Expose() firstPrice?: number; // Цена на для нового пользователя
  @Expose() primary?: boolean; // Является ли абонемент основным
}
