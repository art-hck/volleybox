import { Controller, Get, Param, Post, Query, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ScheduleRequest } from './model/schedule-request';
import { AuthGuard } from '../auth/guard/auth.guard';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { ScheduleService } from './schedule.service';
import { TokenPayload } from '../auth/model/token-payload';
import { EventInstanceWithMembers } from './model/event-instance';
import { Event, EventWithMembers } from './model/event';

@Controller('api/schedule')
export class ScheduleController {
  constructor(private readonly service: ScheduleService) {}

  @Get()
  @UsePipes(
    new ValidationPipe({
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  )
  async schedule(@Query() { dateFrom, dateTo }: ScheduleRequest) {
    return this.service.getSchedule(dateFrom, dateTo);
  }

  @Get('skills')
  getEventSkills(): Promise<Event['skill'][]> {
    return this.service.eventSkills();
  }

  @Get('places')
  getEventPlaces(): Promise<Event['place'][]> {
    return this.service.eventPlaces();
  }

  @Get('types')
  getEventTypes(): Promise<Event['type'][]> {
    return this.service.eventTypes();
  }

  @Get(':id')
  async getEvent(@Param('id') id: string): Promise<EventWithMembers> {
    const eventInstance = await this.service.getEventInstanceById(id, EventInstanceWithMembers);
    return { ...(await this.service.getEventTemplateById(eventInstance.templateId)), ...eventInstance };
  }

  @UseGuards(AuthGuard)
  @Post(':id/signIn')
  async sign(@Param('id') id: string, @Token() token: TokenPayload) {
    await this.service.signIn(id, token.user.id);
  }

  @UseGuards(AuthGuard)
  @Post(':id/signOut')
  async signOut(@Param('id') id: string, @Token() { user }: TokenPayload) {
    await this.service.signOut(id, user.id);
  }
}
