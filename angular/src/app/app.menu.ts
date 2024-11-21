interface Menu {
  title: string
  link: any
  icon: string
  getQueryParams?: () => any,
  hideOnDesktop: boolean
}

export const appMenu = (isPlatformBrowser = true): Menu[] => [
  {
    title: 'Расписание',
    link: 'schedule',
    icon: 'edit_calendar',
    getQueryParams: () => ({ 'side-nav-state': isPlatformBrowser && localStorage.getItem('app-side-nav-state') !== "0" ? null : "0"}),
    hideOnDesktop: false
  },

  // {
  //   title: 'Профиль',
  //   link: [{
  //     outlets: {
  //       modal: ['profile', 'me'],
  //       sidebar: null
  //     }
  //   }],
  //   icon: 'account_circle',
  //   hideOnDesktop: true
  // },
  {
    title: 'Цены',
    link: 'price',
    icon: 'wallet',
    hideOnDesktop: false
  },
  {
    title: 'Залы',
    link: 'places',
    icon: 'place',
    hideOnDesktop: false
  }
];
