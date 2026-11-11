import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';
import { ASSESSMENT_ICONS } from '../../shared/models/assessment.icons';

/**
 * Route con của `/onluyenv4/assessments` (Kiểm tra, đánh giá — chỉ giáo viên,
 * `canMatch` đặt ở route cấp một trong `onluyenv4.routes.ts`).
 *
 * - `''` — Bài tập - Nhiệm vụ: kanban (mặc định) / dạng bảng.
 * - `:taskId` — Quản lý bài, mở từ "Báo cáo" / "Chấm bài". Header có nút ←
 *   về danh sách; mục cuối đường dẫn là tên bài (màn đặt bằng `setCrumb`).
 *
 * Icon của màn đăng ký ở route bọc ngoài (xem `assessment.icons.ts`): icon
 * olkit không có, và từng hằng Solar/Mynaui để không tải nguyên bộ.
 *
 * `title` màn danh sách là tên trên Figma ("Bài tập - Nhiệm vụ"); mục menu vẫn
 * là "Kiểm tra, đánh giá" (người dùng chọn 2026-10-14).
 */
export const ASSESSMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(ASSESSMENT_ICONS)),
    ],
    // Header khu này không có chip chuỗi ngày (Figma chỉ có chuông); chỗ đó ở
    // màn Quản lý bài dành cho nút "Trợ lý AI" (người dùng 2026-10-14).
    data: { header: { streak: false } },
    children: [
      {
        path: ':taskId',
        loadComponent: () =>
          import('./pages/assessment-detail/assessment-detail').then((m) => m.AssessmentDetail),
        data: {
          title: 'Quản lý bài',
          header: {
            streak: false,
            back: '/onluyenv4/assessments',
            backLabel: 'Bài tập - Nhiệm vụ',
          },
        },
      },
      {
        path: '',
        loadComponent: () => import('./pages/assessments/assessments').then((m) => m.Assessments),
        data: { title: 'Bài tập - Nhiệm vụ' },
      },
    ],
  },
];
