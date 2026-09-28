import { Routes } from '@angular/router';

export const MENUBAR_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./menubar-doc.component').then((m) => m.MenubarDocComponent),
  },
];
