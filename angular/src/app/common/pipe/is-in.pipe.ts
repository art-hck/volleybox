import { inject, Pipe, PipeTransform } from '@angular/core';
import { UserService } from '../service/user.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { Event } from '../model/event';

@Pipe({
  name: 'isIn',
  standalone: true,
})
export class IsInPipe implements PipeTransform {
  readonly user = toSignal(inject(UserService).user$);

  transform(payload: Event['membersIds']): boolean {
    const user = this.user();
    return !!user && payload.includes(user.id);
  }
}
