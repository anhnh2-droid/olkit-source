import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';;
import { HOMEROOM_ICONS } from '../../shared/models/homeroom.icons';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';
import { Homeroom } from './pages/homeroom/homeroom';

/**
 * Route con của `/onluyenv4/homeroom` (Lớp chủ nhiệm — chỉ giáo viên, `canMatch`
 * đặt ở route cấp một trong `onluyenv4.routes.ts`).
 *
 * - `Homeroom` là màn cha: đường dẫn + hàng 3 tab + `<router-outlet>`.
 *   Mỗi tab một URL để gửi đường dẫn, bấm Back đều đúng tab.
 * - `assignments/:studentId` (bài tập của một học sinh) KHÔNG nằm trong màn
 *   cha: thiết kế không có hàng tab ở màn này.
 *
 * `assignments/:studentId` khai TRƯỚC route `''` cho dễ đọc; hai đường dẫn khác
 * số đoạn nên không đè nhau.
 *
 * Icon Solar của màn đăng ký ở route bọc ngoài (xem `homeroom.icons.ts`) —
 * thiếu thì mỗi lần mở màn tải nguyên bộ Solar 12 MB.
 */
export const HOMEROOM_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(HOMEROOM_ICONS)),
    ],
    children: [
      {
        path: 'assignments/:studentId',
        loadComponent: () =>
          import('./pages/student-assignments/student-assignments').then(
            (m) => m.StudentAssignments,
          ),
      },
      {
        path: '',
        component: Homeroom,
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'students' },
          {
            path: 'students',
            loadComponent: () => import('./pages/students/students').then((m) => m.Students),
          },
          {
            path: 'assignments',
            loadComponent: () =>
              import('./pages/assignments/assignments').then((m) => m.Assignments),
          },
          {
            path: 'self-study',
            component: PlaceholderPage,
            data: { title: 'Báo cáo tự học' },
          },
        ],
      },
    ],
  },
];
