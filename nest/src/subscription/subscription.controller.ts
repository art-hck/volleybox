import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guard/auth.guard';
import { subscriptions } from './mocks/subscriptions';
import { NotFoundException } from '@nestjs/common/exceptions/not-found.exception';
import { userSubscriptions } from './mocks/user-subscriptions';
import { TokenPayload } from '../auth/service/token.service';
import { add, endOfDay } from 'date-fns';
import { TZDate } from '@date-fns/tz';
import { Token } from '../auth/decorator/token-mapping.decorator';
import { UserSubscription } from './models/user-subscription';

@Controller('api/subscription')
export class SubscriptionController {
  @UseGuards(AuthGuard)
  @Get('buy/:id')
  buy(@Param('id') id: string, @Token() token: TokenPayload) {
    const subscription = subscriptions.find(s => s.id === id);
    if (!subscription) throw new NotFoundException();
    const userSubscription: UserSubscription = {
      id: Math.random().toString(16).slice(2),
      expired: add(endOfDay(new TZDate().withTimeZone('Europe/Moscow')), { days: subscription.expiredDays }),
      eventTypeIds: subscription.eventTypeIds,
      amount: subscription.amount,
      userId: token.user.id,
      eventIds: [],
    };
    userSubscriptions.push(userSubscription);
    return userSubscription;
  }

  @UseGuards(AuthGuard)
  @Get('list')
  getByUserId(@Token() token: TokenPayload) {
    return userSubscriptions.filter(s => s.userId === token.user.id);
  }

}
