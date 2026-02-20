import { Expose } from 'class-transformer';
import { Uuid } from '../../prisma/model/uuid';

export class Skill {
  @Expose() id!: Uuid;
  @Expose() name!: string;
  @Expose() shortname!: string;
  @Expose() alias!: string;
  @Expose() weight!: number;
}
