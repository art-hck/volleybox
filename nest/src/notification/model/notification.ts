import { User } from '../../user/model/user';
import { Expose } from 'class-transformer';

export class Notification {
  @Expose() id!: string;
  @Expose() userId!: User['id'];
  @Expose() title!: string;
  @Expose() description!: string;
  @Expose() icon!: string;
  @Expose() unread!: boolean;
  @Expose() date!: Date;
  @Expose() routerLink: any;
}
