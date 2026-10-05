import { Routes } from '@angular/router';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/**
 * Route con của `/onluyenv4/reports`.
 *
 * `hoc-sinh/:studentId` là màn "Báo cáo quá trình học tập của học sinh" — có
 * thiết kế trong cùng dự án Claude Design nhưng CHƯA dựng. Khai trước để liên
 * kết ở bảng học sinh không rơi vào trang 404, mà vào "Đang xây dựng" như mọi
 * màn chưa làm khác.
 */
export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/reports/reports').then((m) => m.Reports),
  },
  {
    path: 'students/:studentId',
    component: PlaceholderPage,
    data: { title: 'Quá trình học tập của học sinh' },
  },
];
