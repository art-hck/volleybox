import { inject, InjectionToken } from '@angular/core';
import { LocalstorageService } from '../service/localstorage.service';
import { Menu } from '../model/menu';

export const MENU = new InjectionToken<Menu[]>('MenuToken', {
  providedIn: 'root',
  factory: () => {
    const localStorage = inject(LocalstorageService);
    return [
      {
        id: 'subscriptions',
        title: 'Абонементы',
        link: ['', { outlets: { sidenav: ['subscriptions'] } }],
        icon: 'confirmation_number',
        roles: ['user'],
        hideOnDesktop: true,
      },
      {
        id: 'events',
        title: 'Тренировки',
        link: ['', { outlets: { sidenav: ['events'] } }],
        icon: 'timer',
        roles: ['user'],
        hideOnDesktop: true,
        divider: true,
      },
      {
        id: 'admin',
        title: 'Управление',
        link: [''],
        icon: 'memory',
        roles: ['admin'],
        hideOnDesktop: true,
        divider: true,
      },
      {
        id: 'schedule',
        title: 'Расписание',
        link: '/schedule',
        icon: 'calendar_month',
        getQueryParams: () => ({ 'side-nav-state': localStorage.getItem('app-side-nav-state') !== "0" ? null : "0" }),
      },
      {
        id: 'price',
        title: 'Цены',
        link: '/price',
        icon: 'wallet',
      },
      {
        id: 'places',
        title: 'Залы',
        link: '/places',
        icon: 'place',
      },
    ];
  }
});
