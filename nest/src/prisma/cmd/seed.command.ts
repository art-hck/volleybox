import { Command, CommandRunner } from 'nest-commander';
import { PrismaService } from '../prisma.service';

@Command({ name: 'seed', description: 'Заполнить тестовыми БД данными' })
export class SeedCommand extends CommandRunner {
  constructor(private readonly db: PrismaService) {
    super();
  }

  async run(): Promise<void> {
    this.db.seed();
  }
}
