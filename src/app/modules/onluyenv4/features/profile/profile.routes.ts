import { Routes } from '@angular/router';

/**
 * Route con của `/onluyenv4/profile` — gắn ở `onluyenv4.routes.ts` bằng
 * `loadChildren`. Figma node 840-10173; tài liệu `docs/pages/profile.md`.
 */
export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/profile-page/profile-page').then((m) => m.ProfilePage),
    data: { title: 'Hồ sơ' },
  },
  {
    path: 'detail',
    loadComponent: () =>
      import('./pages/profile-detail/profile-detail').then((m) => m.ProfileDetail),
    data: { title: 'Hồ sơ chi tiết' },
  },
];
