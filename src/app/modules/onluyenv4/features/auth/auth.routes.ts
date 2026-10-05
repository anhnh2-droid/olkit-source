import { Routes } from '@angular/router';
import { AuthLayout } from '../../layouts/auth-layout/auth-layout';

/**
 * Đăng nhập — trong `AuthLayout`, không menu.
 *
 * Gắn ở `onluyenv4.routes.ts` dưới `path: 'login'`. Trang ngoài ứng dụng sau
 * này (quên mật khẩu, đăng ký) thêm một dòng `path` cấp một ở file gốc — bộ rà
 * `e2e/routes.ts` chỉ đọc `path` trong file gốc — rồi trỏ `loadChildren` vào
 * một mảng route riêng ở đây, cùng khung `AuthLayout`.
 */
export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: AuthLayout,
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/login/login').then((m) => m.Login),
      },
    ],
  },
];
