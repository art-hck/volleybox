import { EventRepeatRule } from '../../schedule/model/event-repeat-rule';
import { Frequency } from 'rrule';

const until = new Date('2025-12-13');
export const eventRepeatRules: EventRepeatRule[] = [
  { templateId: 'e71f6f5d-f959-4510-b18a-bc4831809c27', rule: { dtstart: new Date('2024-01-08T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  {
    templateId: 'c7843b8a-ce97-46f7-bc6e-433ac4843084',
    rule: { dtstart: new Date('2024-01-08T20:00+03:00'), until, freq: Frequency.WEEKLY, byweekday: ['MO', 'FR'] },
  },
  {
    templateId: 'ff0b24e3-028a-494c-8318-5220bc08d1a5',
    rule: { dtstart: new Date('2024-01-08T20:00+03:00'), until, freq: Frequency.WEEKLY, byweekday: ['MO', 'TH'] },
  },
  { templateId: 'ae0ec1d0-cc6e-4775-a8d1-1b19c48d38f1', rule: { dtstart: new Date('2024-01-09T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  { templateId: '8a4949c7-88d8-47ac-8349-cdaea9a554ff', rule: { dtstart: new Date('2024-01-09T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  { templateId: '0b274a24-f577-40dd-b5c7-69bc7c329768', rule: { dtstart: new Date('2024-01-09T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  { templateId: '7bf7f06a-c94f-41b3-8742-ce64c733ab60', rule: { dtstart: new Date('2024-01-10T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  { templateId: 'bc69d24d-703b-479b-9cf0-e22db4809e27', rule: { dtstart: new Date('2024-01-10T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  { templateId: 'a36dc4f1-c9a4-43ec-a66e-bf082dd73f72', rule: { dtstart: new Date('2024-01-11T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  { templateId: '88b54944-9a47-4545-9731-7de51aaf955f', rule: { dtstart: new Date('2024-01-12T20:00+03:00'), until, freq: Frequency.WEEKLY } },
  { templateId: '98ed6196-49f4-430c-b94a-b632b3858a45', rule: { dtstart: new Date('2024-01-13T11:00+03:00'), until, freq: Frequency.WEEKLY } },
  {
    templateId: 'a4261fab-ed18-40f7-873c-8a504a32d052',
    rule: { dtstart: new Date('2024-10-13T20:00+03:00'), count: 5, freq: Frequency.MONTHLY, bymonthday: [1, 15] },
  },
];
