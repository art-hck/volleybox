import { User } from '../../user/models/user';
import { Team } from '../../user/models/team';

export interface EventTemplate {
  id: string;
  // Тип тренировки
  type: {
    id: string;
    name: string;
    weight: number;
  };
  // Уровень тренировки
  level: {
    id: string;
    name: string;
    shortname: string;
    alias: string;
    weight: number;
  };
  // Место проведения
  place: {
    id: string;
    name: string;
    image: string;
  };
  // Макс. количество участников
  limit: number;
  // Продолжительность
  duration: number;
  // Команда
  team?: Team;
  // Тренер
  coach?: User;
  // Ограничения по полу
  gender?: 'female' | 'male';
  // Рейтинг
  rate?: {
    value: number;
    count: number;
  };
  // Индикатор популяпрности
  isPopular?: boolean;
  // Приватная тренировка только для определенных пользователей
  allowed?: User['id'][];
  // Админский доступ к тренировке конкретным пользователям
  managersIds?: User['id'][];
}
