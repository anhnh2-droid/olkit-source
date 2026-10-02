import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { roleGuard } from '../../auth/role.guard';
import { CurrentUserService } from '../../common/services/current-user.service';
import type { UserRole } from '../../common/models/user-role';
import { PlaceholderPageComponent } from '../../components/placeholder-page/placeholder-page.component';
import { HomeComponent } from './home';

/** Slug trang chủ của từng vai — `/onluyenv4/<slug>`. */
export const HOME_SLUGS: Record<UserRole, string> = {
  student: 'home-students',
  teacher: 'home-teachers',
  parent: 'home-parents',
};

/**
 * Route con của `/onluyenv4` (trang chủ).
 *
 * `HomeComponent` là màn cha chỉ có `<router-outlet>`; mỗi vai một trang chủ
 * riêng ở URL riêng. Vào `/onluyenv4` thì chuyển sang trang chủ của vai hiện
 * tại — `redirectTo` dạng hàm đọc `CurrentUserService.role()` lúc điều hướng.
 *
 * Mỗi route con có `canMatch` đúng vai: vai khác gõ thẳng URL thì rơi về
 * `forbidden` (khi `ROLE_GUARD_ENABLED` bật — xem `auth/role.guard.ts`).
 *
 * Giáo viên và phụ huynh chưa có trang chủ riêng → `PlaceholderPageComponent`,
 * như mọi màn chưa dựng.
 */
export const HOME_ROUTES: Routes = [
  {
    path: '',
    component: HomeComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: () => HOME_SLUGS[inject(CurrentUserService).role()],
      },
      {
        path: HOME_SLUGS.student,
        canMatch: [roleGuard(['student'])],
        loadComponent: () =>
          import('./home-student/home-student.component').then((m) => m.HomeStudentComponent),
      },
      {
        path: HOME_SLUGS.teacher,
        canMatch: [roleGuard(['teacher'])],
        component: PlaceholderPageComponent,
        data: { title: 'Trang chủ giáo viên' },
      },
      {
        path: HOME_SLUGS.parent,
        canMatch: [roleGuard(['parent'])],
        component: PlaceholderPageComponent,
        data: { title: 'Trang chủ phụ huynh' },
      },
    ],
  },
];
