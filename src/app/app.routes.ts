import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { loggedInGuard, loggedOutGuard, roleGuard } from './guards/auth.guard';
import { AuthService } from './services/auth.service';

const managers = roleGuard('Admin', 'Manager');
const admins = roleGuard('Admin');

export const routes: Routes = [
  {
    path: 'login',
    title: 'ចូលប្រើ · DR-MART POS',
    canActivate: [loggedOutGuard],
    loadComponent: () => import('./views/login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [loggedInGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: () => inject(AuthService).homeUrl() },
      {
        path: 'pos',
        title: 'លក់ទំនិញ · DR-MART POS',
        loadComponent: () => import('./views/pos/pos').then((m) => m.Pos),
      },
      {
        path: 'sales',
        title: 'វិក្កយបត្រ · DR-MART POS',
        loadComponent: () => import('./views/sales/sales').then((m) => m.Sales),
      },
      {
        path: 'customers',
        title: 'អតិថិជន · DR-MART POS',
        data: { kind: 'customers' },
        loadComponent: () => import('./views/contacts/contacts').then((m) => m.Contacts),
      },
      {
        path: 'dashboard',
        title: 'ទិដ្ឋភាពទូទៅ · DR-MART POS',
        canActivate: [managers],
        loadComponent: () => import('./views/dashboard/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'products',
        title: 'ទំនិញ · DR-MART POS',
        canActivate: [managers],
        loadComponent: () => import('./views/products/products').then((m) => m.Products),
      },
      {
        path: 'categories',
        title: 'ប្រភេទទំនិញ · DR-MART POS',
        canActivate: [managers],
        loadComponent: () => import('./views/categories/categories').then((m) => m.Categories),
      },
      {
        path: 'stock-ins',
        title: 'ស្តុកចូល · DR-MART POS',
        canActivate: [managers],
        loadComponent: () => import('./views/stock-ins/stock-ins').then((m) => m.StockIns),
      },
      {
        path: 'suppliers',
        title: 'អ្នកផ្គត់ផ្គង់ · DR-MART POS',
        canActivate: [managers],
        data: { kind: 'suppliers' },
        loadComponent: () => import('./views/contacts/contacts').then((m) => m.Contacts),
      },
      {
        path: 'reports',
        title: 'របាយការណ៍ · DR-MART POS',
        canActivate: [managers],
        loadComponent: () => import('./views/reports/reports').then((m) => m.Reports),
      },
      {
        path: 'users',
        title: 'អ្នកប្រើប្រាស់ · DR-MART POS',
        canActivate: [admins],
        loadComponent: () => import('./views/users/users').then((m) => m.Users),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
