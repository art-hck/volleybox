import { Pipe, PipeTransform } from '@angular/core';
import { User } from '@nest/src/user/model/user';

@Pipe({
  name: 'gameRoleName',
  standalone: true
})
export class GameRoleNamePipe implements PipeTransform {

  readonly roleNames: Record<NonNullable<User['gameRoles']>[number], string> = {
    setter: 'Связующий',
    hitter: 'Доигровщик',
    blocker: 'Центральный блокирующий',
    libero: 'Либеро',
    diagonal: 'Диагональный'
  };

  transform(gameRoles: User['gameRoles']): string[] | undefined {
    return gameRoles?.map(role => this.roleNames[role]);
  }
}
