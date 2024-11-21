import { EventTemplate } from './event-template';
import { User } from '../../user/models/user';

export interface EventInstance {
  id: string;
  // Ссылка на базовую инф. о тренировке
  templateId: EventTemplate['id'];
  // Какая по счету тренировка
  index: number;
  // Начало тренировки (дата время)
  date: Date;
  // Участники
  members: User['id'][];
  // Замена тренера
  substitution?: User;
  // Тренеровка отменена
  canceled?: boolean;
  // Текст предупреждение
  warning?: {
    title: string;
    description: string;
  };
}
