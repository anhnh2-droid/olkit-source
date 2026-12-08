import { Routes } from '@angular/router';

export const DATA_TABLE_DOC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./data-table-doc.component').then((m) => m.DataTableDocComponent),
  },
];
