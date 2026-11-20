import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';;
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';
import { leavePlayerGuard } from '../../core/guards/leave-player.guard';
import { SUBJECT_ICONS } from '../../shared/models/subject.icons';

/**
 * Route con của `/onluyenv4/self-study`.
 *
 * Icon môn đăng ký ở đây — `provideOlIcons` không dùng được vì `OlIconService`
 * là service gốc, chỉ đọc provider cấp ứng dụng. Initializer của route chạy
 * lúc route nạp lần đầu nên bộ icon (≈75 KB) chỉ tải khi học sinh vào Tự học.
 *
 * `tests/:testId/attempt` khai TRƯỚC `tests/:subjectId` cho dễ đọc; hai đường
 * dẫn khác số đoạn nên không đè nhau.
 */
export const SELF_STUDY_ROUTES: Routes = [
  {
    path: '',
    providers: [provideEnvironmentInitializer(() => inject(OlIconService).register(SUBJECT_ICONS))],
    children: [
      /** Hub Tự học — chưa dựng. */
      { path: '', component: PlaceholderPage, data: { title: 'Tự học' } },
      /** Menu con "Tự học" (sidebar code-demo): Bài giảng · Tự luyện — chưa dựng. */
      { path: 'lessons', component: PlaceholderPage, data: { title: 'Bài giảng' } },
      { path: 'practice', component: PlaceholderPage, data: { title: 'Tự luyện' } },
      {
        path: 'tests/:testId/attempt',
        loadComponent: () => import('./pages/test-player/test-player').then((m) => m.TestPlayer),
        canDeactivate: [leavePlayerGuard],
        // Khung thi: không header chung, không menu — màn tự vẽ header navy + footer số câu
        data: { header: { variant: 'none', chrome: 'exam' } },
      },
      {
        path: 'tests/:testId/result',
        loadComponent: () =>
          import('./pages/test-result-overview/test-result-overview').then(
            (m) => m.TestResultOverview,
          ),
        // Tổng quan (SC05, 2026-11-20): mascot cú, điểm tổng /10, 4 chip, bảng
        // theo phần (chỉ khi nhiều phần), nút Xem chi tiết / Làm lại / Thoát
        data: {
          title: 'Kết quả bài kiểm tra',
          header: { variant: 'none', chrome: 'exam' },
        },
      },
      {
        path: 'tests/:testId/result/detail',
        loadComponent: () => import('./pages/test-result/test-result').then((m) => m.TestResult),
        // Chi tiết từng câu (v2) — Quay lại về màn tổng quan
        data: {
          title: 'Chi tiết bài kiểm tra',
          header: { variant: 'none', chrome: 'exam' },
        },
      },
      {
        path: 'tests',
        loadComponent: () => import('./pages/tests/tests').then((m) => m.Tests),
      },
      {
        path: 'tests/:subjectId',
        loadComponent: () => import('./pages/tests/tests').then((m) => m.Tests),
      },
    ],
  },
];
