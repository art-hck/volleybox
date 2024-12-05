import { EventTemplate } from '../../schedule/model/event-template';
import { Expose } from 'class-transformer';

export class User {
  @Expose() id!: string;
  @Expose() phone!: string; // Телефон
  @Expose() roles!: Array<'coach' | 'user' | 'manager' | 'admin'>; // Роль
  @Expose() avatar?: string; // Аватар
  @Expose() birthDate?: Date; // День рождения
  @Expose() description?: string; // Короткое описание
  @Expose() experience?: number; // Опыт игры (лет)
  @Expose() gameRoles?: Array<'setter' | 'hitter' | 'blocker' | 'libero' | 'diagonal'>; // Амплуа
  @Expose() gender?: Gender; // Пол
  @Expose() height?: number; // Рост
  @Expose() incognito?: boolean; // Скрывать имя в записи
  @Expose() name?: string; // Имя
  @Expose() nickname?: string; // Прозвище
  @Expose() skill?: EventTemplate['skill']; // Навык игры
}

export type Gender = 'male' | 'female';
