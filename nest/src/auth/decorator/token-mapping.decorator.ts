import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestWithToken } from '../models/request-with-token';

export const Token = createParamDecorator((_, executionContext: ExecutionContext) => {
  const request = executionContext.switchToHttp().getRequest<RequestWithToken>();
  return request.tokenPayload;
});
