import { Routes } from '@angular/router';
import { PlaceholderPageComponent } from './features/_placeholder/placeholder-page.component';

/**
 * Định tuyến khu Ôn Luyện v4.
 *
 * ## Vì sao MỌI đường dẫn khai ở một file
 *
 * Bộ rà tự động (`e2e/routes.ts`) đọc danh sách trang bằng cách quét thuộc
 * tính `path` trong chính file này. Tách route ra từng thư mục nghiệp vụ thì
 * bộ rà không thấy, và trang mới nằm ngoài vòng kiểm mà **không ai biết** —
 * đúng loại lỗi im lặng khó phát hiện nhất.
 *
 * Nên: mọi `path` cấp một nằm ở đây, phần `loadComponent` trỏ sang thư mục
 * nghiệp vụ. Route con sâu hơn (ví dụ `:id`) khai trong file route của chính
 * nghiệp vụ đó.
 *
 * ## Ba tầng
 *
 * - **`login`** — ngoài khung, chiếm trọn màn hình như sản phẩm thật
 * - **`_playground/*`** — bàn thử component, không phải màn nghiệp vụ
 * - **còn lại** — trong khung `AppShellComponent`, có menu và thanh trên
 *
 * ## Thêm một màn
 *
 * Xem `docs/cau-truc.md`. Tóm tắt: thêm `route` vào `layout/nav-menus.ts`,
 * thêm một dòng ở đây, dựng thư mục trong `features/`.
 */
export const ONLUYENV4_ROUTES: Routes = [
  /**
   * Đăng nhập — NGOÀI khung ứng dụng.
   *
   * Khai trước route khung để khớp sớm hơn; nếu đặt sau, đường dẫn `login` sẽ
   * rơi vào nhánh con của khung và hiện kèm menu.
   */
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login-demo.component').then((m) => m.LoginDemoComponent),
  },

  /** Bàn thử component — giữ lại để đối chiếu khi sửa thư viện. */
  {
    path: '_playground/app-nav',
    loadComponent: () =>
      import('./_playground/app-nav/app-nav-demo.component').then((m) => m.AppNavDemoComponent),
  },
  {
    path: '_playground/sitemap',
    loadComponent: () =>
      import('./_playground/sitemap/demo-index.component').then((m) => m.DemoIndexComponent),
  },

  /** Khung ứng dụng: menu trái, thanh trên, navbar đáy trên di động. */
  {
    path: '',
    loadComponent: () => import('./layout/app-shell.component').then((m) => m.AppShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/pages/home/home-page.component').then(
            (m) => m.HomePageComponent,
          ),
      },
      { path: 'lop-hoc-so', component: PlaceholderPageComponent, data: { title: 'Lớp học số' } },
      { path: 'hoc-lieu-so', component: PlaceholderPageComponent, data: { title: 'Học liệu số' } },
      {
        path: 'lich-hoc',
        component: PlaceholderPageComponent,
        data: { title: 'Lịch học trực tuyến' },
      },
      {
        path: 'lop-truc-tuyen',
        component: PlaceholderPageComponent,
        data: { title: 'Lớp học trực tuyến' },
      },
      {
        path: 'tu-hoc',
        loadChildren: () => import('./features/tu-hoc/tu-hoc.routes').then((m) => m.TU_HOC_ROUTES),
      },
      { path: 'plus', component: PlaceholderPageComponent, data: { title: 'Ôn luyện Plus' } },
      { path: 'cuoc-thi', component: PlaceholderPageComponent, data: { title: 'Cuộc thi' } },
      { path: 'ai-convo', component: PlaceholderPageComponent, data: { title: 'AI Convo' } },
      {
        path: 'tien-trinh',
        component: PlaceholderPageComponent,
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
        path: 'chuoi-ngay-hoc',
        loadComponent: () =>
          import('./features/streak/pages/streak/streak-page.component').then(
            (m) => m.StreakPageComponent,
          ),
        data: { title: 'Chuỗi ngày học' },
      },
      {
        path: 'ma-kich-hoat',
        component: PlaceholderPageComponent,
        data: { title: 'Mã kích hoạt' },
      },
      {
        path: 'ho-tro',
        component: PlaceholderPageComponent,
        data: { title: 'Hướng dẫn & Hỗ trợ' },
      },
      {
        path: 'xay-dung-hoc-lieu',
        component: PlaceholderPageComponent,
        data: { title: 'Xây dựng học liệu số' },
      },
      {
        path: 'kiem-tra',
        component: PlaceholderPageComponent,
        data: { title: 'Kiểm tra, đánh giá' },
      },
      {
        path: 'chuyen-mon',
        component: PlaceholderPageComponent,
        data: { title: 'Quản lý chuyên môn' },
      },
      {
        path: 'lop-chu-nhiem',
        component: PlaceholderPageComponent,
        data: { title: 'Lớp chủ nhiệm' },
      },
      {
        path: 'bao-cao',
        loadChildren: () => import('./features/bao-cao/report.routes').then((m) => m.REPORT_ROUTES),
      },
      {
        path: 'thanh-toan',
        component: PlaceholderPageComponent,
        data: { title: 'Theo dõi thanh toán' },
      },
      { path: 'ket-qua', component: PlaceholderPageComponent, data: { title: 'Kết quả học tập' } },
      { path: 'hoat-dong', component: PlaceholderPageComponent, data: { title: 'Hoạt động' } },
      {
        path: 'tien-do',
        component: PlaceholderPageComponent,
        data: { title: 'Tiến độ hoạt động' },
      },
      {
        path: 'ket-qua-lop',
        component: PlaceholderPageComponent,
        data: { title: 'Kết quả trên lớp' },
      },
      {
        path: 'ket-qua-tu-hoc',
        component: PlaceholderPageComponent,
        data: { title: 'Kết quả tự học' },
      },
    ],
  },
];
