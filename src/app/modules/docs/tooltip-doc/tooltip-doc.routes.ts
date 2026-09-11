import { Routes } from '@angular/router';

export const TOOLTIP_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./tooltip-doc.component').then((m) => m.TooltipDocComponent),
  },
];
