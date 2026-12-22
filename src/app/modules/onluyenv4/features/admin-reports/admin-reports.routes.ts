import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';
import { ADMIN_REPORT_ICONS } from '../../shared/models/admin-reports.icons';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/**
 * Route con của `/onluyenv4/admin-reports` — Ban giám hiệu.
 *
 * `''` là MỤC LỤC: ba nhóm, 12 thẻ (xem `core/data/admin-reports.json`). Mỗi
 * thẻ dẫn tới một màn báo cáo riêng, và 12 màn đó đều CHƯA thiết kế — người
 * dùng sẽ chốt từng màn sau.
 *
 * ## Vì sao khai đủ 12 route thay vì một `:reportId`
 *
 * Một route động dùng chung sẽ gọn hơn ở đúng ngày hôm nay, rồi hỏng dần:
 *
 * - `PlaceholderPage` lấy tên màn từ `data.title`, một chuỗi TĨNH. Với route
 *   động thì 12 màn chờ cùng mang một cái tên, hoặc phải dựng thêm một
 *   component chỉ để tra tên theo `id` — cả hai đều đắt hơn 12 dòng dưới đây.
 * - `:reportId` nhận MỌI chuỗi, kể cả chuỗi gõ sai: `/admin-reports/abcxyz`
 *   mở ra một trang "Đang xây dựng" trông y hệt trang thật, thay vì 404.
 * - Dựng màn thật cho một loại báo cáo = đổi ĐÚNG MỘT dòng ở đây
 *   (`component: PlaceholderPage` → `loadComponent: …`), không phải gỡ một
 *   nhánh động ra giữa lúc 11 màn còn lại vẫn đang chờ.
 *
 * `path` dưới đây khớp từng ký tự với `id` của thẻ trong `admin-reports.json`,
 * `data.title` khớp `pageTitle ?? title`. Hai điều đó do
 * `core/data/admin-reports-data.spec.ts` gác, nên thêm thẻ mà quên route (hoặc
 * ngược lại) là test đỏ chứ không phải một thẻ dẫn vào 404.
 *
 * ## Hai thẻ DÙNG CHUNG màn với Quản trị trường
 *
 * Người dùng chốt 2026-12-17: `elearning-detail` và `material-detail` ở đây là
 * ĐÚNG hai màn mà `/onluyenv4/course-report` và `/onluyenv4/document-report`
 * (vai `school-admin`, khai ở `onluyenv4.routes.ts`) sẽ mở — cùng báo cáo,
 * khác vai người xem.
 *
 * Nên khi dựng thật: viết MỘT component, rồi cả hai route cùng `loadComponent`
 * trỏ vào nó. Đừng dựng hai bản: hai bản sẽ lệch nhau ngay ở lần sửa đầu tiên,
 * và không ai biết bản nào đúng. Giữ hai URL chứ không gộp làm một, vì
 * `canMatch` chặn theo vai và mỗi vai vào khu của mình.
 *
 * Tên trong `data.title` là tên ĐỦ NGHĨA khi đứng một mình — bốn màn nhóm lớp
 * học trực tuyến vì thế dài hơn chữ trên thẻ ("Báo cáo tổng quan lớp học trực
 * tuyến" chứ không phải "Báo cáo tổng quan"): chuỗi này đi lên thanh tiêu đề
 * và mục cuối đường dẫn, nơi không còn tiêu đề nhóm để dựa vào.
 */
export const ADMIN_REPORTS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideEnvironmentInitializer(() => inject(OlIconService).register(ADMIN_REPORT_ICONS)),
    ],
    loadComponent: () => import('./pages/admin-reports/admin-reports').then((m) => m.AdminReports),
  },

  // ── Nhóm 1: Báo cáo thống kê
  {
    path: 'quality-survey',
    component: PlaceholderPage,
    data: { title: 'Khảo sát chất lượng' },
  },
  {
    path: 'assignments',
    component: PlaceholderPage,
    data: { title: 'Bài tập về nhà, kiểm tra' },
  },
  {
    path: 'self-study',
    component: PlaceholderPage,
    data: { title: 'Nhiệm vụ tự học' },
  },
  {
    path: 'elearning',
    component: PlaceholderPage,
    data: { title: 'Bài giảng số' },
  },

  // ── Nhóm 2: Báo cáo thống kê - Quản lý
  {
    path: 'elearning-overview',
    component: PlaceholderPage,
    data: { title: 'Báo cáo tổng quan bài giảng số - học liệu số' },
  },
  // Dùng chung màn với `/onluyenv4/course-report` (school-admin) — xem đầu file
  {
    path: 'elearning-detail',
    component: PlaceholderPage,
    data: { title: 'Báo cáo chi tiết bài giảng số' },
  },
  // Dùng chung màn với `/onluyenv4/document-report` (school-admin) — xem đầu file
  {
    path: 'material-detail',
    component: PlaceholderPage,
    data: { title: 'Báo cáo chi tiết học liệu số' },
  },
  {
    path: 'teacher-plans',
    component: PlaceholderPage,
    data: { title: 'Báo cáo kế hoạch giáo dục theo giáo viên' },
  },

  // ── Nhóm 3: Báo cáo lớp học trực tuyến
  {
    path: 'live-overview',
    component: PlaceholderPage,
    data: { title: 'Báo cáo tổng quan lớp học trực tuyến' },
  },
  {
    path: 'live-class-report',
    component: PlaceholderPage,
    data: { title: 'Báo cáo lớp học trực tuyến theo lớp' },
  },
  {
    path: 'live-student-report',
    component: PlaceholderPage,
    data: { title: 'Báo cáo lớp học trực tuyến theo học sinh' },
  },
  {
    path: 'live-teacher-report',
    component: PlaceholderPage,
    data: { title: 'Báo cáo lớp học trực tuyến theo giáo viên' },
  },
];
