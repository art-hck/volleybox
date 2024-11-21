import { Injectable } from '@nestjs/common';
import { users } from '../mocks/users';
import { v4 } from 'uuid';
import { User } from '../models/user';
import { NotificationService } from '../../notification/notification.service';

@Injectable()
export class UserService {
  constructor(private readonly notificationService: NotificationService) {}

  async find(userId: string) {
    return users.find(a => a.id === userId);
  }

  async findByPhone(phone: string) {
    return users.find(a => a.phone === phone);
  }

  async findCoaches() {
    return users.filter(p => p.role === 'coach');
  }

  async create(phone: string) {
    const user: User = { id: v4(), phone, role: 'user' as const };
    users.push(user);
    this.notificationService.pushWelcome(user.id);
    return user;
  }

  async patch(payload: Partial<User> & Pick<User, 'id'>) {
    const user = this.find(payload.id);
    Object.assign(user, payload);
    return user;
  }
}
