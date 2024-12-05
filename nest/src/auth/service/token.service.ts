import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { JsonWebTokenError } from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common/exceptions/unauthorized.exception';
import { TokenPayload } from '../model/token-payload';

@Injectable()
export class TokenService {
  private readonly JWT_SECRET = this.configService.get('JWT_SECRET');
  private readonly JWRT_SECRET = this.configService.get('JWRT_SECRET');
  private readonly JWT_EXP = this.configService.get('JWT_EXP');
  private readonly JWRT_EXP = this.configService.get('JWRT_EXP');

  constructor(private configService: ConfigService) {}

  sign(user: TokenPayload['user']) {
    const { id, roles } = user;
    const token = jwt.sign({ user: { id, roles } }, this.JWT_SECRET, { expiresIn: this.JWT_EXP });
    const refresh_token = jwt.sign({ user: { id, roles } }, this.JWRT_SECRET, { expiresIn: this.JWRT_EXP });
    return { token, refresh_token };
  }

  renew(refreshToken: string) {
    const { user } = this.verifyRefresh(refreshToken);
    return this.sign(user);
  }

  verify(token: string) {
    try {
      return jwt.verify(token, this.JWT_SECRET) as TokenPayload;
    } catch (e) {
      if (e instanceof JsonWebTokenError) {
        throw new UnauthorizedException(e);
      } else throw e;
    }
  }

  verifyRefresh(token: string) {
    try {
      return jwt.verify(token, this.JWRT_SECRET) as TokenPayload;
    } catch (e) {
      throw new UnauthorizedException(e);
    }
  }
}
