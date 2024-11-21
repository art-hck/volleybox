import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { TokenService } from '../service/token.service';
import { RequestWithToken } from '../models/request-with-token';

/**
 * Если есть токен - проверяет валидность и записывает его данные в request.tokenPayload. Если нет - пропускает.
 * Для ограничения доступа использовать AuthGuard
 */
@Injectable()
export class TokenGuard implements CanActivate {
  constructor(private tokenService: TokenService) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithToken>();
    const authorization = request.headers.authorization;

    const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (token) {
      request.tokenPayload = this.tokenService.verify(token);
    }
    return true;
  }
}
