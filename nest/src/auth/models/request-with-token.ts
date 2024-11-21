import { Request } from 'express';
import { TokenPayload } from '../service/token.service';

export type RequestWithToken = Request & { tokenPayload: TokenPayload };
