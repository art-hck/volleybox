import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  sanitizeNulls<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj, (_, value) => (value === null ? undefined : value)));
  }
}
