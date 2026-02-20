import { Me } from '@nest/src/user/model/user';
import { Observable } from 'rxjs';

export interface Menu {
  id: string;
  title: string;
  link: any;
  icon: string;
  getQueryParams?: () => any;
  hideOnDesktop?: boolean;
  roles?: Me['roles'];
  counter?: number;
  description?: string;
  asyncDescription?: Observable<string>;
  divider?: boolean;
}
