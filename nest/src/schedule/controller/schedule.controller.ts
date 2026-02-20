import { Controller, Delete, Get, Param, Put, Query, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ScheduleRequest } from '../request/schedule.request';
import { AuthGuard } from '../../auth/guard/auth.guard';
import { Token } from '../../auth/decorator/token-mapping.decorator';
import { EventService } from '../event.service';
import { TokenPayload } from '../../auth/model/token-payload';
import { User } from '../../user/model/user';
import { Event } from '../model/event';

@Controller('api/schedule')
export class ScheduleController {
  constructor(private readonly service: EventService) {}

  @Get()
  @UsePipes(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
  async schedule(@Query() { dateFrom, dateTo }: ScheduleRequest) {
    return this.service.getSchedule(dateFrom, dateTo);
  }

  @Get(':id')
  async getEvent(@Param('id') id: Event['id']): Promise<Event> {
    return await this.service.getEvent(id);
  }

  @Get(':id/members')
  async getEventMembers(@Param('id') id: Event['id']): Promise<User[]> {
    // await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * (1500 - 100 + 1)) + 1100));
    return await this.service.getEventMembers(id);
  }

  @UseGuards(AuthGuard)
  @Put(':id/sign')
  async signIn(@Param('id') id: Event['id'], @Token() { user }: TokenPayload): Promise<void> {
    await this.service.signIn(id, user.id);
  }

  @UseGuards(AuthGuard)
  @Delete(':id/sign')
  async signOut(@Param('id') id: Event['id'], @Token() { user }: TokenPayload): Promise<void> {
    await this.service.signOut(id, user.id);
  }
}
