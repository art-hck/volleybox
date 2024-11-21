import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { UserService } from './service/user.service';
import { User } from './models/user';

@Controller('api/user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('coaches')
  async getCoaches() {
    return await this.userService.findCoaches();
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.userService.find(id);
  }

  @Patch(':id')
  async patchUser(@Body() body: Partial<User>) {
    return body;
  }
}
