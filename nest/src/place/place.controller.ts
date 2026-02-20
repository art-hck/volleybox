import { Controller, Get } from '@nestjs/common';
import { Place } from './model/place';
import { PrismaService } from '../prisma/prisma.service';
import { plainToInstance } from 'class-transformer';

@Controller('api/places')
export class PlaceController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  async getEventPlaces(): Promise<Place[]> {
    const result = await this.db.eventPlace.findMany({ include: { coordinates: true } });
    return result.map(result => plainToInstance(Place, this.db.sanitizeNulls(result), { excludeExtraneousValues: true }));
  }
}
