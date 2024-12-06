import { Routes } from '@angular/router';
import { appGuard } from './common/guard/app.guard';
import { authorizationGuard } from './common/guard/authorization.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [appGuard],
    children: []
  },
  {
    path: 'landing',
    title: 'Школа волейбола VolleyBox в Москве',
    loadComponent: () => import('./component/landing/landing.component'),
  },
  {
    path: 'schedule',
    title: 'Расписание - VolleyBox',
    loadComponent: () => import('./component/schedule/schedule.component'),
    children: [
      {
        path: ':id',
        loadComponent: () => import('./component/schedule/schedule-event/event.component'),
        children: [
          {
            path: '',
            redirectTo: 'info',
            pathMatch: 'full',
          },
          {
            path: 'info',
            loadComponent: () => import('./component/schedule/schedule-event/event-info/event-info.component')
          },
          {
            path: 'buy',
            loadComponent: () => import('./component/schedule/schedule-event/event-buy/event-buy.component'),
          }
        ],
      },
      {
        path: 'filter',
        outlet: 'sidebar',
        children: []
      },
    ]
  },
  {
    path: 'price',
    title: 'Цены - VolleyBox',
    loadComponent: () => import('./component/price/price.component')
  },
  {
    path: 'places',
    title: 'Наши залы - VolleyBox',
    loadComponent: () => import('./component/places/places.component')
  },
  {
    path: '',
    outlet: 'modal',
    children: [
      {
        path: 'auth',
        loadComponent: () => import('./component/auth/auth.component')
      },
      {
        path: 'welcome',
        loadComponent: () => import('./component/welcome/welcome.component'),
      },
      {
        path: 'user/:id',
        canActivate: [authorizationGuard],
        runGuardsAndResolvers: 'always',
        loadComponent: () => import('./component/user/user.component'),
      },
    ],
  },
  {
    path: 'notifications',
    outlet: 'sidenav',
    loadComponent: () => import('./component/notifications/notifications.component'),
  },
  {
    path: 'events',
    outlet: 'sidenav',
    loadComponent: () => import('./component/user-events/user-events.component'),
    canActivate: [authorizationGuard],
  },
  {
    path: 'menu',
    outlet: 'sidebar',
    loadComponent: () => import('./common/component/sidebar-menu/sidebar-menu.component'),
  },
  {
    path: '**', pathMatch: 'full', redirectTo: '/'
  }
];
