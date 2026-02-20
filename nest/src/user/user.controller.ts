import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { Me, User } from './model/user';
import { AuthGuard } from '../auth/guard/auth.guard';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { TokenPayload } from '../auth/model/token-payload';
import { UserInfo } from './model/user-info';
import { UserPatch } from './model/user-patch';

@Controller('api/user')
export class UserController {
  constructor(private userService: UserService) {}

  @UseGuards(AuthGuard)
  @Get()
  async findMe(@Token() { user }: TokenPayload): Promise<Me> {
    return this.userService.findById(user.id, Me);
  }

  @UseGuards(AuthGuard)
  @Patch()
  async patchMe(@Body() body: UserPatch, @Token() { user }: TokenPayload): Promise<void> {
    return await this.userService.update(user.id, body);
  }

  @UseGuards(AuthGuard)
  @Get('info')
  async getMyInfo(@Token() { user }: TokenPayload): Promise<UserInfo> {
    const events = await this.userService.findUserEvents(user.id);
    const subscriptions = await this.userService.findUserSubscriptions(user.id);
    return { events, subscriptions };
  }

  @Get('coaches')
  async getCoaches(): Promise<User[]> {
    return await this.userService.findCoaches();
  }

  // @Get(':id')
  // async getUser(@Param('id') id: User['id']) {
  //   return this.userService.findById(id);
  // }

  // @Patch(':id')
  // async patchUser(@Body() body: Partial<User>) {
  //   return body;
  // }
}
