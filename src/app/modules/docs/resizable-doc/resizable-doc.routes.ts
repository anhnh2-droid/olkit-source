import { Routes } from '@angular/router';

export const RESIZABLE_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./resizable-doc.component').then((m) => m.ResizableDocComponent),
  },
];
