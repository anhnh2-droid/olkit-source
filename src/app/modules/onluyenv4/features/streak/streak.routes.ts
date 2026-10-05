import { Routes } from '@angular/router';

/** Chuỗi ngày học — mở từ chỉ số trên header, không có mục menu riêng. */
export const STREAK_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/streak/streak').then((m) => m.Streak),
    data: { title: 'Chuỗi ngày học' },
  },
];
