import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';
import { AuthService } from '../../core/services/auth.service';
import type { UserRole } from '../../shared/models/user-role';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';
import { Home } from './pages/home/home';

/** Slug trang chủ của từng vai — `/onluyenv4/<slug>`. */
export const HOME_SLUGS: Record<UserRole, string> = {
  student: 'home-students',
  teacher: 'home-teachers',
  parent: 'home-parents',
  manager: 'home-managers',
  admin: 'home-admins',
  'school-admin': 'home-school-admins',
};

/**
 * Route con của `/onluyenv4` (trang chủ).
 *
 * `Home` là màn cha chỉ có `<router-outlet>`; mỗi vai một trang chủ
 * riêng ở URL riêng. Vào `/onluyenv4` thì chuyển sang trang chủ của vai hiện
 * tại — `redirectTo` dạng hàm đọc `AuthService.role()` lúc điều hướng.
 *
 * Mỗi route con có `canMatch` đúng vai: vai khác gõ thẳng URL thì rơi về
 * `forbidden` (khi `ROLE_GUARD_ENABLED` bật — xem `core/guards/role.guard.ts`).
 *
 * Giáo viên và phụ huynh chưa có trang chủ riêng → `PlaceholderPage`,
 * như mọi màn chưa dựng.
 */
export const HOME_ROUTES: Routes = [
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: () => HOME_SLUGS[inject(AuthService).role()],
      },
      {
        path: HOME_SLUGS.student,
        canMatch: [roleGuard(['student'])],
        loadComponent: () => import('./pages/home-student/home-student').then((m) => m.HomeStudent),
      },
      {
        path: HOME_SLUGS.teacher,
        canMatch: [roleGuard(['teacher'])],
        component: PlaceholderPage,
        data: { title: 'Trang chủ giáo viên' },
      },
      {
        path: HOME_SLUGS.parent,
        canMatch: [roleGuard(['parent'])],
        component: PlaceholderPage,
        data: { title: 'Trang chủ phụ huynh' },
      },
      {
        path: HOME_SLUGS.manager,
        canMatch: [roleGuard(['manager'])],
        component: PlaceholderPage,
        data: { title: 'Trang chủ Phòng / Sở' },
      },
      {
        path: HOME_SLUGS.admin,
        canMatch: [roleGuard(['admin'])],
        component: PlaceholderPage,
        data: { title: 'Trang chủ Ban giám hiệu' },
      },
      {
        path: HOME_SLUGS['school-admin'],
        canMatch: [roleGuard(['school-admin'])],
        component: PlaceholderPage,
        data: { title: 'Trang chủ Quản trị trường' },
      },
    ],
  },
];
