import { EventTemplate } from '../../schedule/models/event-template';

export interface User {
  id: string;
  phone: string;
  role: 'coach' | 'user' | 'manager' | 'admin';
  name?: string;
  level?: EventTemplate['level'];
  birthDate?: Date;
  gameRole?: Array<'setter' | 'hitter' | 'blocker' | 'libero' | 'diagonal'>;
  experience?: number;
  avatar?: string;
  height?: number;
  description?: string;
  incognito?: boolean;
}
