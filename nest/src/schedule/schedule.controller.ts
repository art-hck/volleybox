import { Controller, Get, Param, Post, Query, Request, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ScheduleRequestTdo } from './dto/schedule-request-tdo';
import { AuthGuard } from '../auth/guard/auth.guard';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { TokenPayload } from '../auth/service/token.service';
import { ScheduleService } from './schedule.service';
import { eventLevels } from './mocks/event-levels';
import { eventPlaces } from './mocks/event-places';
import { eventTypes } from './mocks/event-types';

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
  async schedule(@Query() { dateFrom, dateTo }: ScheduleRequestTdo, @Request() request: any, @Token() token?: TokenPayload) {
    return this.service.getSchedule(dateFrom, dateTo, token?.user.id);
  }

  @Get('levels')
  getEventLevels() {
    return eventLevels;
  }

  @Get('places')
  getEventPlaces() {
    return eventPlaces;
  }

  @Get('types')
  getEventTypes() {
    return eventTypes;
  }

  @Get(':id')
  async getEvent(@Param('id') id: string) {
    const eventInstance = await this.service.getEventInstanceById(id);
    return await this.service.getEventByInstance(eventInstance);
  }

  @UseGuards(AuthGuard)
  @Post(':id/signIn')
  async sign(@Param('id') id: string, @Token() token: TokenPayload) {
    await this.service.signIn(id, token.user);
  }

  @UseGuards(AuthGuard)
  @Post(':id/signOut')
  async signOut(@Param('id') id: string, @Token() token: TokenPayload) {
    await this.service.signOut(id, token.user.id);
  }
}
