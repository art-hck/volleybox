import { EventTemplate } from './event-template';
import { User } from '../../user/model/user';
import { Exclude, Expose, Transform } from 'class-transformer';

export class EventInstance {
  @Expose() id!: string;
  @Expose() templateId!: EventTemplate['id']; // Ссылка на базовую инф. о тренировке
  @Expose() index!: number; // Какая по счету тренировка
  @Expose() date!: Date; // Начало тренировки (дата время)
  @Expose() @Transform(({ obj: { members = [] } }) => (members as User[]).map(({ id }) => id)) membersIds!: User['id'][]; // Участники
  @Expose() substitution?: User; // Замена тренера
  @Expose() canceled?: boolean; // Тренеровка отменена
  @Expose() warning?: {
    // Текст предупреждение
    title: string;
    description: string;
  };
}

export class EventInstanceWithMembers extends EventInstance {
  @Expose()
  members!: User[];
  @Exclude()
  declare membersIds: never;
}
