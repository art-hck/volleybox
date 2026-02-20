import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guard/auth.guard';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { TokenPayload } from '../auth/model/token-payload';
import { SubscriptionService } from './subscription.service';
import { Subscription } from './model/subscription';
import { UserSubscription } from './model/user-subscription';

@Controller('api/subscription')
export class SubscriptionController {
  constructor(private readonly service: SubscriptionService) {}

  @Get()
  get() {
    return this.service.getSubscriptions();
  }

  @UseGuards(AuthGuard)
  @Get('buy/:id')
  buy(@Param('id') id: Subscription['id'], @Token() { user }: TokenPayload): Promise<UserSubscription> {
    return this.service.buyUserSubscription(id, user.id);
  }

  @UseGuards(AuthGuard)
  @Get('freeze/:id')
  freeze(@Param('id') id: UserSubscription['id'], @Token() { user }: TokenPayload) {
    return this.service.freezeUserSubscription(id, user.id);
  }
}
