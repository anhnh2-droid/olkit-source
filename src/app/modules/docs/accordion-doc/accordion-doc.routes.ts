import { Routes } from '@angular/router';

export const ACCORDION_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./accordion-doc.component').then((m) => m.AccordionDocComponent),
  },
];
