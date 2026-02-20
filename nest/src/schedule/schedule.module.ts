import { Module } from '@nestjs/common';
import { ScheduleController } from './controller/schedule.controller';
import { EventService } from './event.service';
import { ScheduleAdminController } from './controller/schedule-admin.controller';
import { PlaceController } from '../place/place.controller';
import { TypeController } from './controller/type.controller';
import { SkillController } from '../skill/skill.controller';

@Module({
  controllers: [ScheduleController, ScheduleAdminController, PlaceController, TypeController, SkillController],
  providers: [EventService],
})
export class ScheduleModule {}
