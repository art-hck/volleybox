import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guard/auth.guard';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { TokenPayload } from '../auth/model/token-payload';
import { SubscriptionService } from './subscription.service';

@Controller('api/subscription')
export class SubscriptionController {
  constructor(private readonly service: SubscriptionService) {}

  @Get()
  get() {
    return this.service.getSubscrptions();
  }

  @UseGuards(AuthGuard)
  @Get('buy/:id')
  buy(@Param('id') subscriptionId: string, @Token() { user }: TokenPayload) {
    return this.service.buyUserSubscription(subscriptionId, user.id);
    // const subscription = subscriptions.find(s => s.id === subscriptionId);
    // if (!subscription) throw new NotFoundException();
    // const userSubscription: UserSubscription = {
    //   id: v4(),
    //   expired: add(endOfDay(new TZDate().withTimeZone('Europe/Moscow')), { days: subscription.expiredDays }),
    //   eventTypeIds: subscription.eventTypeIds,
    //   amount: subscription.amount,
    //   userId: user.id,
    //   eventIds: [],
    // };
    // // this.service.
    // userSubscriptions.push(userSubscription);
    // return userSubscription;
  }
}
