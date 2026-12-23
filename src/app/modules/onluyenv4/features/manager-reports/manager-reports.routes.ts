import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';
import { MANAGER_REPORT_ICONS } from '../../shared/models/manager-reports.icons';

/**
 * Route con của `/onluyenv4/manager-reports` — Phòng / Sở GD.
 *
 * `''` là MỤC LỤC (xem `core/data/manager-reports.json`); mỗi thẻ dẫn tới một
 * màn báo cáo riêng. Hôm nay đúng một màn thật: Báo cáo Học liệu số.
 *
 * ## `path` khớp `id` của thẻ
 *
 * `app-report-card` ghép đường bằng `<basePath>/<id>`, nên `path` dưới đây
 * phải khớp từng ký tự với `id` trong `manager-reports.json`, và `data.title`
 * khớp `pageTitle ?? title`. Hai điều đó do
 * `core/data/manager-reports-data.spec.ts` gác, nên thêm thẻ mà quên route
 * (hoặc ngược lại) là test đỏ chứ không phải một thẻ dẫn vào 404.
 *
 * ## Không dùng một route động `:reportId`
 *
 * Cùng lý do đã ghi ở `admin-reports.routes.ts`: `:reportId` nhận MỌI chuỗi,
 * kể cả chuỗi gõ sai, nên `/manager-reports/abcxyz` sẽ mở ra một màn trông
 * như thật thay vì 404.
 *
 * Icon đăng ký ở route CHA nên mục lục và mọi màn báo cáo con dùng chung một
 * lượt đăng ký.
 *
 * ## `header.hideTitle` trên màn báo cáo
 *
 * Người dùng chốt 2026-12-23 bỏ khối tiêu đề của thanh trên ở màn Học liệu
 * số, để bảng bắt đầu ngay — cùng cách `profile` và `self-study` làm.
 * `data.title` VẪN giữ nguyên: nó còn nuôi mục cuối đường dẫn (breadcrumb
 * không bị `hideTitle` ẩn) và tiêu đề tài liệu.
 */
export const MANAGER_REPORTS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(MANAGER_REPORT_ICONS)),
    ],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/manager-reports/manager-reports').then((m) => m.ManagerReports),
      },
      {
        path: 'materials',
        loadComponent: () =>
          import('./pages/materials-report/materials-report').then((m) => m.MaterialsReport),
        data: { title: 'Báo cáo Học liệu số', header: { hideTitle: true } },
      },
    ],
  },
];
