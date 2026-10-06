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
 *   `canMatch: [roleGuard([...vai])]` đúng theo `shared/models/nav-menus.ts`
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
          },
          {
            path: 'classes',
            canMatch: [roleGuard(['student', 'teacher'])],
            component: PlaceholderPage,
            data: { title: 'Lớp học số' },
          },
          {
            path: 'materials',
            canMatch: [roleGuard(['student'])],
            component: PlaceholderPage,
            data: { title: 'Học liệu số' },
          },
          {
            path: 'schedule',
            canMatch: [roleGuard(['student'])],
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
            canMatch: [roleGuard(['student', 'parent'])],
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
           * Chưa dựng màn; `main-layout.ts` `onUserAction` điều hướng tới đây.
           */
          {
            path: 'profile',
            canMatch: [roleGuard(ALL_ROLES)],
            component: PlaceholderPage,
            data: { title: 'Trang cá nhân' },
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
            component: PlaceholderPage,
            data: { title: 'Kiểm tra, đánh giá' },
          },
          {
            path: 'department',
            canMatch: [roleGuard(['teacher'])],
            component: PlaceholderPage,
            data: { title: 'Quản lý chuyên môn' },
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
            canMatch: [roleGuard(['teacher'])],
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
          { path: 'forbidden', component: ForbiddenPage },
        ],
      },
    ],
  },
];
