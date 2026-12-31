import { Routes } from '@angular/router';

export const STOREFRONT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/home-page/home-page.component').then(
        (m) => m.HomePageComponent
      ),
  },
  {
    path: 'cycles',
    loadComponent: () =>
      import('./components/catalog-page/catalog-page.component').then(
        (m) => m.CatalogPageComponent
      ),
  },
  {
    path: 'cycles/:slug',
    loadComponent: () =>
      import('./components/cycle-detail-page/cycle-detail-page.component').then(
        (m) => m.CycleDetailPageComponent
      ),
  },
  {
    path: 'cart',
    loadComponent: () =>
      import('./components/cart-page/cart-page.component').then(
        (m) => m.CartPageComponent
      ),
  },
];
