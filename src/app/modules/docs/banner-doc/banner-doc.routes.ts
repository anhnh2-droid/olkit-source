import { Routes } from '@angular/router';

export const BANNER_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./banner-doc.component').then((m) => m.BannerDocComponent),
  },
];
