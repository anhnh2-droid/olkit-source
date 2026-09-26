import { Routes } from '@angular/router';
import { PlaceholderPageComponent } from '../_placeholder/placeholder-page.component';

/**
 * Route con của `/onluyenv4/bao-cao`.
 *
 * `hoc-sinh/:studentId` là màn "Báo cáo quá trình học tập của học sinh" — có
 * thiết kế trong cùng dự án Claude Design nhưng CHƯA dựng. Khai trước để liên
 * kết ở bảng học sinh không rơi vào trang 404, mà vào "Đang xây dựng" như mọi
 * màn chưa làm khác.
 */
export const REPORT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/teacher-report/teacher-report.component').then(
        (m) => m.TeacherReportComponent,
      ),
  },
  {
    path: 'hoc-sinh/:studentId',
    component: PlaceholderPageComponent,
    data: { title: 'Quá trình học tập của học sinh' },
  },
];
