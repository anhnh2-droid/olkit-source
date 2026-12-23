import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Routes } from '@angular/router';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { ApiService } from './core/services/api.service';
import { roleGuard } from './core/guards/role.guard';
import { ALL_ROLES } from './shared/models/user-role';
import { ForbiddenPage } from './shared/components/forbidden-page/forbidden-page';
import { PlaceholderPage } from './shared/components/placeholder-page/placeholder-page';

/**
 * Định tuyến khu Ôn Luyện v4 — MỤC LỤC URL → thư mục `features/`.
 *
 * ## Mọi `path` cấp một khai ở file này
 *
 * Bộ rà `e2e/routes.ts` đọc danh sách trang bằng cách quét thuộc tính `path`
 * trong chính file này. Tách route cấp một ra file khác thì bộ rà không thấy,
 * trang mới nằm ngoài vòng kiểm mà không ai biết. Route con (`:id`, màn con
 * của một nhóm) khai trong `<chức-năng>.routes.ts` của nhóm đó.
 *
 * Vì cùng lý do, route viết dạng object `{ path: … }` đầy đủ — gói vào hàm
 * tiện ích thì bộ rà không đọc được.
 *
 * ## Hai tầng
 *
 * - **`login`** — ngoài khung, chiếm trọn màn hình
 * - **còn lại** — trong khung `MainLayout`; mỗi route có
 *   `canMatch: [roleGuard([...vai])]` đúng theo `layouts/main-layout/sidebars/menus/nav-menus.ts`
 *   (spec `core/guards/role.guard.spec.ts` đối chiếu)
 *
 * URL không mang vai; slug tiếng Anh = tên thư mục trong `features/`.
 *
 * ## Thêm một màn
 *
 * Xem `docs/structure.md` mục "Luồng khi có màn mới".
 */
export const ONLUYENV4_ROUTES: Routes = [
  /**
   * Gốc của cả khu — cấp `HttpClient` kèm hai interceptor và `ApiService`.
   *
   * Cấp ở đây chứ không ở `app.config.ts`: file đó của docs app, nằm ngoài
   * module. Route có `providers` tạo injector riêng, mọi route con (kể cả
   * `loadChildren`) thấy được. Chưa màn nào gọi API — xem `core/services/api.service.ts`.
   */
  {
    path: '',
    providers: [
      provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
      ApiService,
    ],
    children: [
      /**
       * Đăng nhập — NGOÀI khung ứng dụng.
       *
       * Khai trước route khung để khớp sớm hơn; nếu đặt sau, đường dẫn `login` sẽ
       * rơi vào nhánh con của khung và hiện kèm menu.
       */
      {
        path: 'login',
        loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
      },

      /** Khung ứng dụng: menu trái, thanh trên, navbar đáy trên di động. */
      {
        path: '',
        loadComponent: () => import('./layouts/main-layout/main-layout').then((m) => m.MainLayout),
        children: [
          {
            path: '',
            canMatch: [roleGuard(ALL_ROLES)],
            loadChildren: () => import('./features/home/home.routes').then((m) => m.HOME_ROUTES),
            // Ô "Nhập ID nội dung từ bộ sách" CHỈ ở trang chủ (người dùng 2026-10-07)
            data: { header: { search: true } },
          },
          {
            path: 'classes',
            canMatch: [roleGuard(['student', 'teacher'])],
            children: [{ path: '**', component: PlaceholderPage, data: { title: 'Lớp học số' } }],
          },
          {
            path: 'materials',
            canMatch: [roleGuard(['student'])],
            component: PlaceholderPage,
            data: { title: 'Học liệu số' },
          },
          {
            path: 'schedule',
            canMatch: [roleGuard(['student', 'parent'])],
            component: PlaceholderPage,
            data: { title: 'Lịch học trực tuyến' },
          },
          {
            path: 'live-classes',
            canMatch: [roleGuard(['student', 'teacher'])],
            component: PlaceholderPage,
            data: { title: 'Lớp học trực tuyến' },
          },
          {
            path: 'self-study',
            canMatch: [roleGuard(['student'])],
            loadChildren: () =>
              import('./features/self-study/self-study.routes').then((m) => m.SELF_STUDY_ROUTES),
          },
          {
            path: 'plus',
            canMatch: [roleGuard(['student', 'parent', 'teacher'])],
            component: PlaceholderPage,
            data: { title: 'Ôn luyện Plus' },
          },
          {
            path: 'contests',
            canMatch: [roleGuard(['student'])],
            component: PlaceholderPage,
            data: { title: 'Cuộc thi' },
          },
          {
            path: 'ai-convo',
            canMatch: [roleGuard(['student', 'teacher'])],
            component: PlaceholderPage,
            data: { title: 'AI Convo' },
          },
          {
            path: 'progress',
            canMatch: [roleGuard(['student', 'parent'])],
            component: PlaceholderPage,
            data: { title: 'Tiến trình học tập' },
          },

          /**
           * Chuỗi ngày học — mở từ nút lửa ở header, KHÔNG có trong menu trái.
           *
           * Không thêm vào `nav-menus.ts`: menu trái là các khu nghiệp vụ, còn đây
           * là màn chi tiết của một chỉ số trên header. Thêm vào đó sẽ là mục thứ
           * hai dẫn tới cùng chỗ, và menu trái dài thêm một dòng không cần.
           */
          {
            path: 'streak',
            canMatch: [roleGuard(['student'])],
            loadChildren: () =>
              import('./features/streak/streak.routes').then((m) => m.STREAK_ROUTES),
          },
          {
            path: 'activation-codes',
            canMatch: [roleGuard(['student', 'parent'])],
            component: PlaceholderPage,
            data: { title: 'Mã kích hoạt' },
          },
          /**
           * Menu tài khoản của `ol-app-nav` (Trang cá nhân · Đổi mật khẩu) — mọi vai.
           * Màn đã dựng theo Figma node 840-10173 (`features/profile/`,
           * tài liệu `docs/pages/profile.md`).
           */
          {
            path: 'profile',
            canMatch: [roleGuard(ALL_ROLES)],
            loadChildren: () =>
              import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
          },
          {
            path: 'change-password',
            canMatch: [roleGuard(ALL_ROLES)],
            component: PlaceholderPage,
            data: { title: 'Đổi mật khẩu' },
          },
          {
            path: 'support',
            canMatch: [roleGuard(ALL_ROLES)],
            component: PlaceholderPage,
            data: { title: 'Hướng dẫn & Hỗ trợ' },
          },
          {
            path: 'material-builder',
            canMatch: [roleGuard(['teacher'])],
            component: PlaceholderPage,
            data: { title: 'Xây dựng học liệu số' },
          },
          {
            path: 'assessments',
            canMatch: [roleGuard(['teacher'])],
            loadChildren: () =>
              import('./features/assessments/assessments.routes').then((m) => m.ASSESSMENTS_ROUTES),
          },
          {
            path: 'department',
            canMatch: [roleGuard(['teacher', 'admin'])],
            children: [
              { path: '**', component: PlaceholderPage, data: { title: 'Quản lý chuyên môn' } },
            ],
          },
          {
            path: 'homeroom',
            canMatch: [roleGuard(['teacher'])],
            loadChildren: () =>
              import('./features/homeroom/homeroom.routes').then((m) => m.HOMEROOM_ROUTES),
          },
          {
            path: 'reports',
            canMatch: [roleGuard(['teacher'])],
            loadChildren: () =>
              import('./features/reports/reports.routes').then((m) => m.REPORTS_ROUTES),
          },
          {
            path: 'payments',
            canMatch: [roleGuard(['teacher', 'manager', 'admin'])],
            component: PlaceholderPage,
            data: { title: 'Theo dõi thanh toán' },
          },
          {
            path: 'results',
            canMatch: [roleGuard(['parent'])],
            component: PlaceholderPage,
            data: { title: 'Kết quả học tập' },
          },
          {
            path: 'activities',
            canMatch: [roleGuard(['parent'])],
            component: PlaceholderPage,
            data: { title: 'Hoạt động' },
          },
          {
            path: 'activity-progress',
            canMatch: [roleGuard(['parent'])],
            component: PlaceholderPage,
            data: { title: 'Tiến độ hoạt động' },
          },
          {
            path: 'class-results',
            canMatch: [roleGuard(['parent'])],
            component: PlaceholderPage,
            data: { title: 'Kết quả trên lớp' },
          },
          {
            path: 'self-study-results',
            canMatch: [roleGuard(['parent'])],
            component: PlaceholderPage,
            data: { title: 'Kết quả tự học' },
          },
          /** Đích khi vai hiện tại không được vào URL nào khớp — xem `core/guards/role.guard.ts`. */
          /**
           * Menu sáu vai (sidebar code-demo loop-web, 2026-10-06) — các mục CHƯA dựng
           * màn. Mục có menu con dùng `children: [{ path: '**' }]`: mọi đường dẫn con
           * (`/school-accounts/teachers`…) cùng vào trang chờ của nhóm.
           */
          // ── Học sinh
          {
            path: 'assignments',
            canMatch: [roleGuard(['student'])],
            component: PlaceholderPage,
            data: { title: 'Bài tập' },
          },
          {
            path: 'summer-review',
            canMatch: [roleGuard(['student'])],
            component: PlaceholderPage,
            data: { title: 'Ôn tập hè' },
          },
          /**
           * Ba mục tách từ màn hub Tự học lên menu cấp một (2026-12-22):
           * "Đấu trí" và "Câu hỏi đã đánh dấu" là trang chờ mới; "Phòng thí
           * nghiệm" dùng lại route `laboratory` của giáo viên, chỉ thêm vai.
           */
          {
            path: 'quiz-battle',
            canMatch: [roleGuard(['student'])],
            component: PlaceholderPage,
            data: { title: 'Đấu trí' },
          },
          {
            path: 'bookmarks',
            canMatch: [roleGuard(['student'])],
            component: PlaceholderPage,
            data: { title: 'Câu hỏi đã đánh dấu' },
          },
          // ── Giáo viên
          {
            path: 'ielts',
            canMatch: [roleGuard(['teacher'])],
            component: PlaceholderPage,
            data: { title: 'Luyện thi IELTS' },
          },
          {
            path: 'ai-assistant',
            canMatch: [roleGuard(['teacher'])],
            component: PlaceholderPage,
            data: { title: 'Trợ lý AI' },
          },
          /** Học sinh vào từ menu cấp một, giáo viên từ nhóm công cụ — MỘT màn. */
          {
            path: 'laboratory',
            canMatch: [roleGuard(['student', 'teacher'])],
            component: PlaceholderPage,
            data: { title: 'Phòng thí nghiệm' },
          },
          {
            path: 'change-school-year',
            canMatch: [roleGuard(['teacher'])],
            component: PlaceholderPage,
            data: { title: 'Đổi niên khoá' },
          },
          // ── Phòng / Sở GD
          {
            path: 'elearning-approval',
            canMatch: [roleGuard(['manager'])],
            component: PlaceholderPage,
            data: { title: 'Bài giảng số' },
          },
          {
            path: 'document-approval',
            canMatch: [roleGuard(['manager'])],
            component: PlaceholderPage,
            data: { title: 'Học liệu số' },
          },
          {
            path: 'manager-reports',
            canMatch: [roleGuard(['manager'])],
            loadChildren: () =>
              import('./features/manager-reports/manager-reports.routes').then(
                (m) => m.MANAGER_REPORTS_ROUTES,
              ),
            data: { title: 'Báo cáo, thống kê' },
          },
          {
            path: 'data-sync',
            canMatch: [roleGuard(['manager'])],
            component: PlaceholderPage,
            data: { title: 'Đồng bộ CSDL TP.HCM' },
          },
          // ── Ban giám hiệu
          {
            path: 'material-library',
            canMatch: [roleGuard(['admin'])],
            component: PlaceholderPage,
            data: { title: 'Kho học liệu số' },
          },
          {
            path: 'admin-reports',
            canMatch: [roleGuard(['admin'])],
            loadChildren: () =>
              import('./features/admin-reports/admin-reports.routes').then(
                (m) => m.ADMIN_REPORTS_ROUTES,
              ),
          },
          // ── Quản trị trường — 5 nhóm, menu con tới 3 cấp (`menu-school-admin.ts`)
          {
            path: 'system',
            canMatch: [roleGuard(['school-admin'])],
            children: [
              { path: '**', component: PlaceholderPage, data: { title: 'Quản lý hệ thống' } },
            ],
          },
          {
            path: 'school-accounts',
            canMatch: [roleGuard(['school-admin'])],
            children: [
              { path: '**', component: PlaceholderPage, data: { title: 'Quản lý tài khoản' } },
            ],
          },
          {
            path: 'school-classes',
            canMatch: [roleGuard(['school-admin'])],
            children: [{ path: '**', component: PlaceholderPage, data: { title: 'Quản lý lớp' } }],
          },
          {
            path: 'curriculum',
            canMatch: [roleGuard(['school-admin'])],
            children: [
              { path: '**', component: PlaceholderPage, data: { title: 'Môn học - giáo trình' } },
            ],
          },
          {
            path: 'timetable',
            canMatch: [roleGuard(['school-admin'])],
            component: PlaceholderPage,
            data: { title: 'Thời khoá biểu' },
          },
          {
            path: 'exams',
            canMatch: [roleGuard(['school-admin'])],
            children: [
              { path: '**', component: PlaceholderPage, data: { title: 'Quản lý kỳ thi' } },
            ],
          },
          {
            path: 'ielts-exams',
            canMatch: [roleGuard(['school-admin'])],
            component: PlaceholderPage,
            data: { title: 'Kỳ thi IELTS' },
          },
          {
            path: 'school-reports',
            canMatch: [roleGuard(['school-admin'])],
            children: [{ path: '**', component: PlaceholderPage, data: { title: 'Báo cáo' } }],
          },
          {
            path: 'exam-reports',
            canMatch: [roleGuard(['school-admin'])],
            children: [
              {
                path: '**',
                component: PlaceholderPage,
                data: { title: 'Báo cáo kiểm tra đánh giá' },
              },
            ],
          },
          {
            path: 'lms-hanoi-report',
            canMatch: [roleGuard(['school-admin'])],
            loadChildren: () =>
              import('./features/lms-hanoi-report/lms-hanoi-report.routes').then(
                (m) => m.LMS_HANOI_REPORT_ROUTES,
              ),
          },
          {
            path: 'lms-report',
            canMatch: [roleGuard(['school-admin'])],
            loadChildren: () =>
              import('./features/lms-report/lms-report.routes').then((m) => m.LMS_REPORT_ROUTES),
          },
          /**
           * Hai màn này DÙNG CHUNG với Ban giám hiệu (người dùng chốt
           * 2026-12-17): `course-report` ≡ `/onluyenv4/admin-reports/elearning-detail`,
           * `document-report` ≡ `/onluyenv4/admin-reports/material-detail`.
           * Cùng báo cáo, khác vai người xem.
           *
           * Khi dựng thật: MỘT component, bốn route cùng trỏ vào nó. Hai URL
           * giữ nguyên vì `canMatch` chặn theo vai, mỗi vai vào khu của mình.
           */
          {
            path: 'course-report',
            canMatch: [roleGuard(['school-admin'])],
            component: PlaceholderPage,
            data: { title: 'Báo cáo chi tiết bài giảng số' },
          },
          {
            path: 'document-report',
            canMatch: [roleGuard(['school-admin'])],
            component: PlaceholderPage,
            data: { title: 'Báo cáo chi tiết học liệu số' },
          },
          { path: 'forbidden', component: ForbiddenPage },
        ],
      },
    ],
  },
];
