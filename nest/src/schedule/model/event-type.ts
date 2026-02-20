import { Expose } from 'class-transformer';
import { Uuid } from '../../prisma/model/uuid';

export class EventType {
  @Expose() id!: Uuid;
  @Expose() alias!: string;
  @Expose() name!: string;
  @Expose() shortName!: string;
  @Expose() weight!: number;
}
