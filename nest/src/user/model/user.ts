import { Expose, Transform } from 'class-transformer';
import { Skill } from '../../skill/model/skill';
import { Uuid } from '../../prisma/model/uuid';

export class User {
  @Expose()
  id!: Uuid;
  phone!: string; // Телефон
  roles!: Array<'coach' | 'user' | 'manager' | 'admin'>; // Роль
  @Expose()
  avatar?: string; // Аватар
  @Expose()
  birthDate?: Date; // День рождения
  @Expose()
  description?: string; // Короткое описание
  @Expose()
  experience?: number; // Опыт игры (лет)
  @Expose()
  gameRoles?: Array<'setter' | 'hitter' | 'blocker' | 'libero' | 'diagonal'>; // Амплуа
  @Expose()
  gender?: Gender; // Пол
  @Expose()
  height?: number; // Рост
  incognito?: boolean; // Скрывать имя в записи
  @Transform(({ obj }) => (obj.incognito !== true ? obj.name : undefined))
  @Expose()
  name?: string; // Имя
  @Expose()
  nickname?: string; // Прозвище
  @Expose()
  skill?: Skill; // Навык игры
}

export class Me extends User {
  @Transform(({ obj }) => obj.name)
  @Expose()
  declare name?: string; // Имя
  @Expose()
  declare phone: string; // Телефон
  @Expose()
  declare roles: User['roles']; // Роль
}

export type Gender = 'male' | 'female';
