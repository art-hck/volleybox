import { Pipe, PipeTransform } from '@angular/core';
import { User } from '@nest/src/user/model/user';
import { gameRoles } from '../model/game-roles';

@Pipe({
  name: 'gameRoleName',
  standalone: true
})
export class GameRoleNamePipe implements PipeTransform {

  transform(userGameRoles: User['gameRoles']): string[] | undefined {
    return userGameRoles?.map(role => gameRoles[role]);
  }
}
