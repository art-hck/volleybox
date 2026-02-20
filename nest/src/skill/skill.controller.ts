import { Controller, Get } from '@nestjs/common';
import { Skill } from './model/skill';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api/skills')
export class SkillController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  getEventSkills(): Promise<Skill[]> {
    return this.db.skill.findMany();
  }
}
