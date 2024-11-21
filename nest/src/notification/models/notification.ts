import { User } from '../../user/models/user';

export interface Notification {
  id: string;
  userId: User['id'];
  title: string;
  description: string;
  icon: string;
  unread: boolean;
  routerLink: any;
}
