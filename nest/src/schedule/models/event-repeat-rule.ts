import { Options } from 'rrule';

export interface EventRepeatRule {
  templateId: string;
  rule: Partial<Options>;
}
