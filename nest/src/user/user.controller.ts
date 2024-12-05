import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './model/user';
import { AuthGuard } from '../auth/guard/auth.guard';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { TokenPayload } from '../auth/model/token-payload';
import { ScheduleService } from '../schedule/schedule.service';

@Controller('api/user')
export class UserController {
  constructor(
    private userService: UserService,
    private scheduleService: ScheduleService,
  ) {}

  @Get('coaches')
  async getCoaches() {
    return await this.userService.findCoaches();
  }

  @UseGuards(AuthGuard)
  @Get()
  async findByToken(@Token() { user }: TokenPayload) {
    return this.userService.findById(user.id);
  }

  @UseGuards(AuthGuard)
  @Get('/info')
  async findInfoByToken(@Token() { user }: TokenPayload) {
    const events = await this.scheduleService.getUserEvents(user.id);
    const subscriptions = await this.userService.findUserSubscriptions(user.id);
    return { events, subscriptions };
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.userService.findById(id);
  }

  @Patch(':id')
  async patchUser(@Body() body: Partial<User>) {
    return body;
  }
}
