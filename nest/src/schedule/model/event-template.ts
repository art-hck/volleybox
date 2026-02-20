import { Gender, User } from '../../user/model/user';
import { Team } from '../../team/model/team';
import { Expose, Transform } from 'class-transformer';
import { Place } from '../../place/model/place';
import { EventType } from './event-type';
import { Skill } from '../../skill/model/skill';
import { Uuid } from '../../prisma/model/uuid';

export class EventTemplate {
  @Expose() id!: Uuid;
  @Expose() coachId?: User['id']; // Тренер
  @Expose() duration!: number; // Продолжительность
  @Expose() gender?: Gender; // Ограничения по полу
  @Expose() isPopular?: boolean; // Индикатор популяпрности
  @Expose() limit!: number; // Макс. количество участников
  @Expose() placeId!: Place['id']; // Место проведения
  @Expose() rate?: { value: number; count: number }; // Рейтинг
  @Expose() skillId!: Skill['id']; // Уровень тренировки
  @Expose() teamId?: Team['id']; // Команда
  @Expose() typeId!: EventType['id']; // Тип тренировки
  // Приватная тренировка только для определенных пользователей
  @Expose()
  @Transform(({ value }) => (value as User[] | undefined)?.map(({ id }) => id))
  allowed?: User['id'][];
  // @TODO: Админский доступ к тренировке конкретным пользователям
  @Expose()
  @Transform(({ value }) => (value as User[] | undefined)?.map(({ id }) => id))
  managersIds?: User['id'][];
}
