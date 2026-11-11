import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';
import { ASSIGNMENT_REPORT_ICONS } from '../../shared/models/assignment-report.icons';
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
    /**
     * `/reports` chuyển về `/reports/teaching` (người dùng 2026-11-10: Báo cáo bài
     * tập vào nhóm "Báo cáo, thống kê" của GV). `ol-app-nav` sáng mục theo TIỀN
     * TỐ URL — để Báo cáo giảng dạy ở `/reports` thì vào `/reports/assignments`
     * cả hai mục con cùng sáng. Link cũ `/reports` vẫn mở đúng màn.
     */
    path: '',
    pathMatch: 'full',
    redirectTo: 'teaching',
  },
  {
    path: 'teaching',
    loadComponent: () => import('./pages/reports/reports').then((m) => m.Reports),
  },
  {
    // Báo cáo thống kê bài tập GVBM — Figma ke8FYL5EYYbjClVbQCwO2X `552:5181` (G01)
    path: 'assignments',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(ASSIGNMENT_REPORT_ICONS)),
    ],
    loadComponent: () =>
      import('./pages/assignment-report/assignment-report').then((m) => m.AssignmentReport),
  },
  {
    // Chi tiết bài tập — Figma `211:2670`, mở từ menu ⋯ › "Chi tiết bài tập"
    path: 'assignments/:assignmentId',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(ASSIGNMENT_REPORT_ICONS)),
    ],
    loadComponent: () =>
      import('./pages/assignment-detail/assignment-detail').then((m) => m.AssignmentDetail),
  },
  {
    // Màn chấm bài hiện có của Ôn Luyện — chưa nối, vào trang chờ
    path: 'assignments/:assignmentId/grading',
    component: PlaceholderPage,
    data: { title: 'Chấm bài' },
  },
  {
    path: 'students/:studentId',
    component: PlaceholderPage,
    data: { title: 'Quá trình học tập của học sinh' },
  },
];
