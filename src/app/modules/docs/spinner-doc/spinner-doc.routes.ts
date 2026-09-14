import { Routes } from '@angular/router';

export const SPINNER_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./spinner-doc.component').then((m) => m.SpinnerDocComponent),
  },
];
