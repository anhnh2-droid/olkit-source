import { Routes } from '@angular/router';

export const SPEED_DIAL_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./speed-dial-doc.component').then((m) => m.SpeedDialDocComponent),
  },
];
