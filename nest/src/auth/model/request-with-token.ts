import { Request } from 'express';

import { TokenPayload } from './token-payload';

export type RequestWithToken = Request & { tokenPayload: TokenPayload };
