import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Routes } from '@angular/router';
import { OlIconService } from '@edmicro/olkit-icons';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';
import { leavePlayerGuard } from '../../core/guards/leave-player.guard';
import { SUBJECT_ICONS } from '../../shared/models/subject.icons';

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
      { path: '', component: PlaceholderPage, data: { title: 'Tự học' } },
      {
        /**
         * Tự luyện — danh sách gói tự luyện theo môn. CÙNG MOTIP với màn Bài
         * giảng (đầu trang + danh sách khoá), khác thiết kế: nền sáng + ba ô
         * số liệu, thẻ NGANG có thanh tiến độ. Xem lớp `Practice`.
         *
         * `hideTitle`: màn tự vẽ đầu trang (`app-practice-hero` có `h1` "Tự
         * luyện") nên khối tiêu đề của khung phải tắt — để cả hai thì chữ "Tự
         * luyện" hiện hai lần cách nhau 60px. `title` vẫn giữ vì breadcrumb
         * đọc nó.
         */
        path: 'practice',
        loadComponent: () => import('./pages/practice/practice').then((m) => m.Practice),
        data: { title: 'Tự luyện', header: { hideTitle: true } },
      },
      /**
       * Màn luyện của MỘT gói — chưa dựng. Khai ở đây để nút CTA trên thẻ
       * (`PracticeCard.link`) dẫn tới một màn có thật trong khung: quy ước của
       * module là không để trang trắng, chứ không phải tắt đường đi.
       *
       * Đứng SAU `practice` cho dễ đọc; hai đường dẫn khác số đoạn nên không
       * đè nhau.
       */
      { path: 'practice/:courseId', component: PlaceholderPage, data: { title: 'Tự luyện' } },
      {
        path: 'lessons',
        loadComponent: () => import('./pages/lessons/lessons').then((m) => m.Lessons),
        /**
         * `hideTitle`: màn tự vẽ đầu trang (tiêu đề + khối lớp) nên khối
         * tiêu đề của khung phải tắt — để cả hai thì chữ "Bài giảng" hiện
         * hai lần cách nhau 60px. `title` vẫn giữ vì breadcrumb đọc nó.
         */
        data: { title: 'Bài giảng', header: { hideTitle: true } },
      },
      {
        /**
         * Màn học khoá MẪU — MỌI môn dùng chung đường dẫn này, không còn
         * `:courseId` (quyết 2026-12-08, người dùng). Chỉ `?lesson=<mã mục>`
         * giữ mục đang xem; xem chú thích lớp `CourseDetail`.
         *
         * `chrome: 'player'`: khung app ẩn menu trái + navbar đáy, màn tự vẽ
         * thanh trên (Thoát · tên mục · công tắc mục lục). Cùng cơ chế với
         * màn làm bài, khác giá trị để sau này hai loại màn lệch nhau được.
         */
        path: 'lessons/course-detail',
        loadComponent: () =>
          import('./pages/course-detail/course-detail').then((m) => m.CourseDetail),
        data: { title: 'Bài giảng', header: { variant: 'none', chrome: 'player' } },
      },
      {
        path: 'tests/:testId/attempt',
        loadComponent: () => import('./pages/test-player/test-player').then((m) => m.TestPlayer),
        canDeactivate: [leavePlayerGuard],
        // Khung thi: không header chung, không menu — màn tự vẽ header navy + footer số câu
        data: { header: { variant: 'none', chrome: 'exam' } },
      },
      {
        path: 'tests/:testId/result',
        loadComponent: () =>
          import('./pages/test-result-overview/test-result-overview').then(
            (m) => m.TestResultOverview,
          ),
        // Tổng quan (SC05, 2026-11-20): mascot cú, điểm tổng /10, 4 chip, bảng
        // theo phần (chỉ khi nhiều phần), nút Xem chi tiết / Làm lại / Thoát
        data: {
          title: 'Kết quả bài kiểm tra',
          header: { variant: 'none', chrome: 'exam' },
        },
      },
      {
        path: 'tests/:testId/result/detail',
        loadComponent: () => import('./pages/test-result/test-result').then((m) => m.TestResult),
        // Chi tiết từng câu (v2) — Quay lại về màn tổng quan
        data: {
          title: 'Chi tiết bài kiểm tra',
          header: { variant: 'none', chrome: 'exam' },
        },
      },
      /**
       * `hideTitle`: màn tự vẽ đầu trang (`app-test-hero` có `h1` "Đề thi sát
       * cấu trúc") nên khối tiêu đề của khung phải tắt — để cả hai thì tiêu đề
       * hiện hai lần. Breadcrumb vẫn giữ (khung dựng từ menu, không theo cờ này).
       */
      {
        path: 'tests',
        loadComponent: () => import('./pages/tests/tests').then((m) => m.Tests),
        data: { header: { hideTitle: true } },
      },
      {
        path: 'tests/:subjectId',
        loadComponent: () => import('./pages/tests/tests').then((m) => m.Tests),
        data: { header: { hideTitle: true } },
      },
    ],
  },
];
