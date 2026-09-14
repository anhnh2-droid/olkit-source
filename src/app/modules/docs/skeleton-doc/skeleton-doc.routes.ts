import { Routes } from '@angular/router';

export const SKELETON_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./skeleton-doc.component').then((m) => m.SkeletonDocComponent),
  },
];
