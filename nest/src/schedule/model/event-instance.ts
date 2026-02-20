import { EventTemplate } from './event-template';
import { User } from '../../user/model/user';
import { Expose, Transform, Type } from 'class-transformer';
import { EventInstanceWarning } from './event-instance-warning';
import { Uuid } from '../../prisma/model/uuid';

export class EventInstance {
  @Expose() id!: Uuid;
  @Expose() templateId!: EventTemplate['id']; // Ссылка на базовую инф. о тренировке
  @Expose() index!: number; // Какая по счету тренировка
  @Expose() date!: Date; // Начало тренировки (дата время)
  @Expose() @Transform(({ value, obj: { members } }) => value ?? (members as User[])?.map(({ id }) => id)) membersIds!: User['id'][]; // Участники
  @Expose() substitutionId?: User['id']; // Замена тренера
  @Expose() canceled?: boolean; // Тренеровка отменена
  @Expose() @Type(() => EventInstanceWarning) warning?: EventInstanceWarning | null;
}
