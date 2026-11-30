import { Routes } from '@angular/router';

/**
 * Route con của `/onluyenv4/profile` — gắn ở `onluyenv4.routes.ts` bằng
 * `loadChildren`. Figma node 840-10173; tài liệu `docs/pages/profile.md`.
 *
 * Chỉ còn màn chính — màn "Hồ sơ chi tiết" là pop-up mở trên trang Hồ sơ
 * (bấm avatar), không còn route riêng `/profile/detail` (xóa 2026-11-30).
 *
 * Trang Hồ sơ không hiện dòng breadcrumb "Trang chủ › Hồ sơ" trên header
 * (`header.hideBreadcrumbs` — chỉ còn "Trang chủ" thì vô nghĩa); tiêu đề
 * "Hồ sơ" vẫn hiện ở header nhờ `data.title`.
 */
export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/profile-page/profile-page').then((m) => m.ProfilePage),
    data: {
      title: 'Hồ sơ',
      header: { hideBreadcrumbs: true },
    },
  },
];
