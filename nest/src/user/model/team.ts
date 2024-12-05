import { User } from './user';
import { Transform } from 'class-transformer';

export class Team {
  id!: string;
  name!: string; // Название
  @Transform(({ value }) => (value as User[]).map(({ id }) => id))
  members!: User['id'][]; // Члены команды
}
