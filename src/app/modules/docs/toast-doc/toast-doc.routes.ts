import { Routes } from '@angular/router';

export const TOAST_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./toast-doc.component').then((m) => m.ToastDocComponent),
  },
];
