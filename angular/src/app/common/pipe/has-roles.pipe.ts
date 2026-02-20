import { Pipe, PipeTransform } from '@angular/core';
import { Me } from '@nest/src/user/model/user';

@Pipe({
  name: 'hasRoles',
  standalone: true
})
export class HasRolesPipe implements PipeTransform {

  transform(user: Me | null, roles?: Me['roles']): boolean {
    return !roles || !!user?.roles.some(role => roles.includes(role));
  }

}
