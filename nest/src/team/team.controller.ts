import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Team } from './model/team';
import { plainToInstance } from 'class-transformer';

@Controller('api/teams')
export class TeamController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  async getTeams(): Promise<Team[]> {
    const result = await this.db.team.findMany({ include: { members: true } });
    return result.map(team => plainToInstance(Team, this.db.sanitizeNulls(team), { excludeExtraneousValues: true }));
  }
}
