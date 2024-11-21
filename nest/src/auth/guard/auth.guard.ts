import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { RequestWithToken } from '../models/request-with-token';
import { UnauthorizedException } from '@nestjs/common/exceptions/unauthorized.exception';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const token = context.switchToHttp().getRequest<RequestWithToken>().tokenPayload;
    if (!token) throw new UnauthorizedException();
    return true;
  }
}
