import { Routes } from '@angular/router';

export const ALERT_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./alert-doc.component').then((m) => m.AlertDocComponent),
  },
];
