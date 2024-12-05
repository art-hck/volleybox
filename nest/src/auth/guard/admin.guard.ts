import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { TokenService } from '../service/token.service';
import { RequestWithToken } from '../model/request-with-token';
import { UnauthorizedException } from '@nestjs/common/exceptions/unauthorized.exception';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private tokenService: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithToken>();
    const authorization = request.headers.authorization;
    const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (!token) throw new UnauthorizedException();
    request.tokenPayload = this.tokenService.verify(token);
    return request.tokenPayload.user.roles.includes('admin');
  }
}
