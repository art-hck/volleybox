import { Injectable } from '@nestjs/common';
import { User } from '../../user/models/user';
import * as jwt from 'jsonwebtoken';
import { JsonWebTokenError, JwtPayload } from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common/exceptions/unauthorized.exception';
import { WsException } from '@nestjs/websockets';

export type TokenPayload = { user: User } & JwtPayload;

@Injectable()
export class TokenService {
  private readonly JWT_SECRET = this.configService.get('JWT_SECRET');
  private readonly JWRT_SECRET = this.configService.get('JWRT_SECRET');
  private readonly JWT_EXP = this.configService.get('JWT_EXP');
  private readonly JWRT_EXP = this.configService.get('JWRT_EXP');

  constructor(private configService: ConfigService) {}

  sign(user: User) {
    const token = jwt.sign({ user }, this.JWT_SECRET, { expiresIn: this.JWT_EXP });
    const refresh_token = jwt.sign({ user }, this.JWRT_SECRET, { expiresIn: this.JWRT_EXP });
    return { token, refresh_token };
  }

  renew(refreshToken: string) {
    const token = this.verifyRefresh(refreshToken);
    return this.sign(token.user);
  }

  verify(token: string, isWs?: boolean) {
    try {
      return jwt.verify(token, this.JWT_SECRET) as TokenPayload;
    } catch (e) {
      if (e instanceof JsonWebTokenError) {
        if (isWs) throw new WsException(e);
        else throw new UnauthorizedException(e);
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
