import { Injectable } from '@nestjs/common';
import { User } from '../../user/model/user';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';
import { PrismaService } from '../prisma.service';
import { plainToInstance } from 'class-transformer';
import { Prisma } from '.prisma/client';

@Injectable()
export class UserRepository {
  constructor(private readonly db: PrismaService) {}

  async findUnique(where: Prisma.UserWhereUniqueInput) {
    const result = await this.db.user.findUnique({ include: { skill: true }, where });
    if (!result) throw new NotFoundException(`User with params ${JSON.stringify(where)} not found`);
    return plainToInstance(User, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }

  async findMany(where: Prisma.UserWhereInput): Promise<User[]> {
    const result = await this.db.user.findMany({ where });
    return result.map(item => plainToInstance(User, this.db.sanitizeNulls(item), { excludeExtraneousValues: true }));
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    const result = await this.db.user.create({ include: { skill: true }, data });
    return plainToInstance(User, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }

  async update(id: User['id'], data: Prisma.UserUpdateInput): Promise<User> {
    const result = await this.db.user.update({ include: { skill: true }, data, where: { id } });
    return plainToInstance(User, this.db.sanitizeNulls(result), { excludeExtraneousValues: true });
  }
}
