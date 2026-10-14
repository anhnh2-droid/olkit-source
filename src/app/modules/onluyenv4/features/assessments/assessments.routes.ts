import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';
import { ASSESSMENT_ICONS } from '../../shared/models/assessment.icons';

/**
 * Route con của `/onluyenv4/assessments` (Kiểm tra, đánh giá — chỉ giáo viên,
 * `canMatch` đặt ở route cấp một trong `onluyenv4.routes.ts`).
 *
 * Icon của màn đăng ký ở đây (xem `assessment.icons.ts`): 8 icon olkit không
 * có, và từng hằng Solar để không tải nguyên bộ.
 *
 * `title` là tên màn trên Figma ("Bài tập - Nhiệm vụ"); mục menu vẫn là "Kiểm
 * tra, đánh giá" nên đường dẫn header ra "Kiểm tra, đánh giá › Bài tập - Nhiệm vụ"
 * (người dùng chọn 2026-10-14).
 */
export const ASSESSMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(ASSESSMENT_ICONS)),
    ],
    loadComponent: () => import('./pages/assessments/assessments').then((m) => m.Assessments),
    data: { title: 'Bài tập - Nhiệm vụ' },
  },
];
