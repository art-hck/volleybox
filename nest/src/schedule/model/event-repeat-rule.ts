import { Options } from 'rrule';
import { Uuid } from '../../prisma/model/uuid';

export interface EventRepeatRule {
  templateId: Uuid;
  rule: Partial<Options>;
}
