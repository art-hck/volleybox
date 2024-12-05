import { Gender, User } from '../../user/model/user';
import { Team } from '../../user/model/team';
import { Expose, Transform, Type } from 'class-transformer';

export class EventTemplate {
  @Expose() id!: string;
  // Тип тренировки
  @Expose() type!: {
    id: string;
    alias: string;
    name: string;
    shortName: string;
    weight: number;
  };
  // Уровень тренировки
  @Expose() skill!: {
    id: string;
    name: string;
    shortname: string;
    alias: string;
    weight: number;
  };
  // Место проведения
  @Expose() place!: {
    id: string;
    name: string;
    image: string;
  };
  // Макс. количество участников
  @Expose() limit!: number;
  // Продолжительность
  @Expose() duration!: number;
  // Команда
  @Expose() @Type(() => Team) team?: Team;
  // Тренер
  @Expose() coach?: User;
  // Ограничения по полу
  @Expose() gender?: Gender;
  // Рейтинг
  @Expose() rate?: {
    value: number;
    count: number;
  };
  // Индикатор популяпрности
  @Expose() isPopular?: boolean;
  // Приватная тренировка только для определенных пользователей
  @Expose() @Transform(({ value }) => (value as User[] | undefined)?.map(({ id }) => id)) allowed?: User['id'][];
  // @TODO: Админский доступ к тренировке конкретным пользователям
  @Expose() @Transform(({ value }) => (value as User[] | undefined)?.map(({ id }) => id)) managersIds?: User['id'][];
}
