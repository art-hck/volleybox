import { User } from './user';

export type UserPatch = Omit<User, 'id' | 'phone' | 'roles' | 'avatar'>;
