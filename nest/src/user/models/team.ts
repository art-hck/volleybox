import { User } from './user';

export interface Team {
  id: string;
  name: string;
  members: User['id'][];
}
