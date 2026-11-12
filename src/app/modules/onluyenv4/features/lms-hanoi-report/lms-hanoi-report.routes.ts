import { Routes } from '@angular/router';

/** Route của chức năng lms-hanoi-report — gắn ở `onluyenv4.routes.ts` bằng `loadChildren`. */
export const LMS_HANOI_REPORT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/lms-hanoi-report/lms-hanoi-report').then((m) => m.LmsHanoiReport),
  },
];
