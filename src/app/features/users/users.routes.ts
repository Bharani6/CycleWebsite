import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    title: 'Users — Northstar Portal',
    loadComponent: () =>
      import('./components/users-page/users-page.component').then((m) => m.UsersPageComponent),
  },
];
