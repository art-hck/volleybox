import { Skill } from '../../skill/model/skill';
import { ForbiddenException } from '@nestjs/common';
import { Gender } from '../../user/model/user';

interface EventForbiddenExceptionTypes {
  Skill: { skill: Skill };
  Team: { date: Date };
  Private: undefined;
  Gender: { gender: Gender };
}

export type EventForbiddenExceptionPayload = {
  [K in keyof EventForbiddenExceptionTypes]: {
    type: K;
    data: EventForbiddenExceptionTypes[K];
  };
}[keyof EventForbiddenExceptionTypes];

export class EventForbiddenException<T extends keyof EventForbiddenExceptionTypes> extends ForbiddenException {
  constructor(
    public readonly type: T,
    public readonly data: EventForbiddenExceptionTypes[T],
  ) {
    super({ type, data });
  }
}
