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
    loadComponent: () => import('./component/landing/landing.component').then(m => m.LandingComponent),
  },
  {
    path: 'schedule',
    title: 'Расписание - VolleyBox',
    loadComponent: () => import('./component/schedule/schedule.component').then(m => m.ScheduleComponent),
    children: [
      {
        path: ':id',
        loadComponent: () => import('./component/schedule/schedule-event/event.component').then(c => c.EventComponent),
        children: [
          {
            path: '',
            redirectTo: 'info',
            pathMatch: 'full',
          },
          {
            path: 'info',
            loadComponent: async () => {
              const c = await import('./component/schedule/schedule-event/event-info/event-info.component');
              return c.EventInfoComponent;
            }
          },
          {
            path: 'buy',
            loadComponent: async () => {
              const c = await import('./component/schedule/schedule-event/event-buy/event-buy.component');
              return c.EventBuyComponent;
            },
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
    loadComponent: () => import('./component/price/price.component').then(m => m.PriceComponent)
  },
  {
    path: 'places',
    title: 'Наши залы - VolleyBox',
    loadComponent: () => import('./component/places/places.component').then(m => m.PlacesComponent)
  },
  {
    path: '',
    outlet: 'modal',
    children: [
      {
        path: 'auth',
        loadComponent: () => import('./component/auth/auth.component').then(m => m.AuthComponent),
      },
      {
        path: 'welcome',
        loadComponent: () => import('./component/welcome/welcome.component').then(m => m.WelcomeComponent),
      },
      {
        path: 'user/:id',
        canActivate: [authorizationGuard],
        runGuardsAndResolvers: 'always',
        loadComponent: () => import('./component/user/user.component').then(m => m.UserComponent),
      },
    ],
  },
  {
    path: 'notifications',
    outlet: 'sidenav',
    loadComponent: () => import('./component/notifications/notifications.component').then(m => m.NotificationsComponent),
  },
  {
    path: 'events',
    outlet: 'sidenav',
    loadComponent: () => import('./component/user-events/user-events.component').then(m => m.UserEventsComponent),
    canActivate: [authorizationGuard],
  },
  {
    path: 'menu',
    outlet: 'sidebar',
    loadComponent: () => import('./common/component/sidebar-menu/sidebar-menu.component').then(m => m.SidebarMenuComponent),
  },
  {
    path: '**', pathMatch: 'full', redirectTo: '/'
  }
];
