import { Routes } from '@angular/router';

export const BLOCKS_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./blocks-doc.component').then((m) => m.BlocksDocComponent),
  },
];
