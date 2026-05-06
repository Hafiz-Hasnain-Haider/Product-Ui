import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './core/layout/admin-layout/admin-layout';
import { environment } from '../environment';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      {
        path: 'inventory/category',
        loadComponent: () =>
          import('./pages/inventory/category/category').then(
            (m) => m.CategoryComponent
          ),
      },
      {
        path: 'inventory/product',
        loadComponent: () =>
          import('./pages/inventory/product/product').then(
            (m) => m.Product
          ),
      },
      {
        path: 'sale/saleadd',
        loadComponent: () =>
          import('./pages/sale/invoice/invoice').then(
            (m) => m.Invoice
          ),
      },
    ],
  },
  { path: '', redirectTo: environment.redirect_url, pathMatch: 'full' },
  { path: '**', redirectTo: '/inventory/product' },
];
