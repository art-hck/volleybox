import { Controller, Get } from '@nestjs/common';
import { EventType } from '../model/event-type';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('api/types')
export class TypeController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  getEventTypes(): Promise<EventType[]> {
    return this.db.eventType.findMany();
  }
}
