import { User } from '../../user/model/user';
import { JwtPayload } from 'jsonwebtoken';

export type TokenPayload = { user: Pick<User, 'id' | 'roles'> } & JwtPayload;
