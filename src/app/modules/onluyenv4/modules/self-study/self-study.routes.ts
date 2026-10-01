import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit';
import { PlaceholderPageComponent } from '../../components/placeholder-page/placeholder-page.component';
import { leavePlayerGuard } from './tests/test-player/leave-player.guard';
import { SUBJECT_ICONS } from './shared/subject.icons';

/**
 * Route con của `/onluyenv4/self-study`.
 *
 * Icon môn đăng ký ở đây — `provideOlIcons` không dùng được vì `OlIconService`
 * là service gốc, chỉ đọc provider cấp ứng dụng. Initializer của route chạy
 * lúc route nạp lần đầu nên bộ icon (≈75 KB) chỉ tải khi học sinh vào Tự học.
 *
 * `tests/:testId/attempt` khai TRƯỚC `tests/:subjectId` cho dễ đọc; hai đường
 * dẫn khác số đoạn nên không đè nhau.
 */
export const SELF_STUDY_ROUTES: Routes = [
  {
    path: '',
    providers: [provideEnvironmentInitializer(() => inject(OlIconService).register(SUBJECT_ICONS))],
    children: [
      /** Hub Tự học — chưa dựng. */
      { path: '', component: PlaceholderPageComponent, data: { title: 'Tự học' } },
      {
        path: 'tests/:testId/attempt',
        loadComponent: () =>
          import('./tests/test-player/test-player.component').then((m) => m.TestPlayerComponent),
        canDeactivate: [leavePlayerGuard],
      },
      {
        path: 'tests/:testId/result',
        component: PlaceholderPageComponent,
        data: { title: 'Kết quả bài kiểm tra' },
      },
      {
        path: 'tests',
        loadComponent: () =>
          import('./tests/test-list/test-list.component').then((m) => m.TestListComponent),
      },
      {
        path: 'tests/:subjectId',
        loadComponent: () =>
          import('./tests/test-list/test-list.component').then((m) => m.TestListComponent),
      },
    ],
  },
];
