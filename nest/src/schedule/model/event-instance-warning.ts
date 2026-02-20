import { Expose } from 'class-transformer';
import { Uuid } from '../../prisma/model/uuid';

export class EventInstanceWarning {
  id?: Uuid;
  @Expose() title!: string;
  @Expose() description!: string;
}
