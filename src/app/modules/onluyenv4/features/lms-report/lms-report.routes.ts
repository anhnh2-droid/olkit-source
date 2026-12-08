import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';
import { LMS_REPORT_ICONS } from '../../shared/models/lms-report.icons';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/**
 * Route của chức năng lms-report — gắn ở `onluyenv4.routes.ts` bằng `loadChildren`.
 *
 * Ba tầng URL: bảng tổng theo giáo viên → học liệu của MỘT giáo viên → xem một
 * học liệu. Tầng cuối CHƯA dựng; khai sẵn để liên kết "Xem học liệu" không rơi
 * vào 404 mà vào trang "Đang xây dựng" như mọi màn chưa làm khác (cùng cách
 * `reports.routes.ts` làm với `students/:studentId`).
 *
 * Icon đăng ký ở route CHA nên cả ba màn con dùng chung một lượt đăng ký.
 */
export const LMS_REPORT_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(LMS_REPORT_ICONS)),
    ],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/lms-report/lms-report').then((m) => m.LmsReport),
      },
      {
        /**
         * `teacherId` vào thẳng input cùng tên của component
         * (`withComponentInputBinding()` bật ở `app.config.ts`).
         */
        path: ':teacherId',
        loadComponent: () =>
          import('./pages/teacher-materials/teacher-materials').then((m) => m.TeacherMaterials),
        /**
         * KHÔNG khai `data.title`: màn tự nối tên thầy cô vào cuối đường dẫn
         * bằng `HeaderSlotStore.setCrumb`. Khai cả hai thì header hiện thừa
         * một cấp ("… › Học liệu số của giáo viên › Hà Thu Trang").
         */
      },
      {
        path: ':teacherId/:materialId',
        component: PlaceholderPage,
        data: { title: 'Xem học liệu số' },
      },
    ],
  },
];
