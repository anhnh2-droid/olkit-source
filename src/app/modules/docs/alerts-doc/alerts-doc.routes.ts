import { Routes } from '@angular/router';

export const ALERTS_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./alerts-doc.component').then(m => m.AlertsDocComponent)
  }
];
