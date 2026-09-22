import { Routes } from '@angular/router';

/**
 * Khu DEMO — màn mẫu dựng bằng olkit, cho dev xem trước khi làm thật.
 *
 * Khác khu docs: trang docs trả lời "component này có thuộc tính gì", khu này
 * trả lời "ghép chúng lại thì ra màn hình nào trong sản phẩm".
 *
 * Khai NGOÀI `children` của `LayoutComponent` trong `app.routes.ts`, nên các
 * trang ở đây render thẳng vào `<router-outlet />` gốc — không có sidebar và
 * header của docs. Cần vậy vì màn đăng nhập phải chiếm trọn màn như thật.
 */
export const DEMO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./demo-index/demo-index.component').then((m) => m.DemoIndexComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login-demo.component').then((m) => m.LoginDemoComponent),
  },
  {
    path: 'layout',
    loadComponent: () =>
      import('./layout/layout-demo.component').then((m) => m.LayoutDemoComponent),
  },
  {
    path: 'app-nav',
    loadComponent: () =>
      import('./app-nav/app-nav-demo.component').then((m) => m.AppNavDemoComponent),
  },
];
