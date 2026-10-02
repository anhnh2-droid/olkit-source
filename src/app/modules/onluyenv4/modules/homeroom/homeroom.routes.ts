import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit';
import { HOMEROOM_ICONS } from '../../common/models/homeroom.icons';
import { PlaceholderPageComponent } from '../../components/placeholder-page/placeholder-page.component';
import { HomeroomComponent } from './homeroom';

/**
 * Route con của `/onluyenv4/homeroom` (Lớp chủ nhiệm — chỉ giáo viên, `canMatch`
 * đặt ở route cấp một trong `onluyenv4.routes.ts`).
 *
 * - `HomeroomComponent` là màn cha: đường dẫn + hàng 3 tab + `<router-outlet>`.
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
          import('./student-assignments/student-assignments.component').then(
            (m) => m.StudentAssignmentsComponent,
          ),
      },
      {
        path: '',
        component: HomeroomComponent,
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'students' },
          {
            path: 'students',
            loadComponent: () =>
              import('./students/students.component').then((m) => m.StudentsComponent),
          },
          {
            path: 'assignments',
            loadComponent: () =>
              import('./assignments/assignments.component').then((m) => m.AssignmentsComponent),
          },
          {
            path: 'self-study',
            component: PlaceholderPageComponent,
            data: { title: 'Báo cáo tự học' },
          },
        ],
      },
    ],
  },
];
