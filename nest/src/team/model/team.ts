import { User } from '../../user/model/user';
import { Expose, Transform } from 'class-transformer';
import { Uuid } from '../../prisma/model/uuid';

export class Team {
  @Expose() id!: Uuid;
  @Expose() name!: string; // Название
  @Expose()
  @Transform(({ value }) => (value as User[]).map(({ id }) => id))
  members!: User['id'][]; // Члены команды
}
