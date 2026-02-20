import { Body, Controller, Delete, Param, Post, Put, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { EventService } from '../event.service';
import { AdminGuard } from '../../auth/guard/admin.guard';
import { EventCancelRequest } from '../request/event-cancel.request';
import { EventCoachSubstitutionRequest } from '../request/event-coach-substitution.request';
import { Event } from '../model/event';
import { ScheduleCreateRequest } from '../request/schedule-create.request';

@UseGuards(AdminGuard)
@Controller('api/schedule')
export class ScheduleAdminController {
  constructor(private readonly service: EventService) {}

  @Put()
  @UsePipes(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
  async create(@Body() { template, rule }: ScheduleCreateRequest): Promise<void> {
    return this.service.createSchedule(template, rule);
  }

  @Delete(':id')
  async cancelEvent(@Param('id') id: Event['id'], @Body() body: EventCancelRequest): Promise<void> {
    return await this.service.cancelEvent(id, body);
  }

  @Post(':id/restore')
  async restoreEvent(@Param('id') id: Event['id']): Promise<void> {
    return this.service.restoreEvent(id);
  }

  @Post(':id/substitution')
  async coachSubstitutionEvent(@Param('id') id: Event['id'], @Body() body: EventCoachSubstitutionRequest): Promise<void> {
    return this.service.coachSubstitutionEvent(id, body);
  }

  @Put(':id/bolt')
  async addBolt(@Param('id') id: Event['id']): Promise<void> {
    return this.service.patchEvent(id, { isPopular: true });
  }

  @Delete(':id/bolt')
  async deleteBolt(@Param('id') id: Event['id']): Promise<void> {
    return this.service.patchEvent(id, { isPopular: false });
  }
}
