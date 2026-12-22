import type { AppNavConfig } from '@edmicro/olkit/app-nav';

/**
 * Menu Học sinh. Phụ huynh tách riêng ở `menu-parent.ts` (2026-10-06).
 *
 * Chuyển từ `code-demo/features/student.ts` (sidebar loop-web). Icon SVG của
 * loop-web (`/assets/svg-v3/nav-bar/*.svg`) đổi sang icon Solar tương ứng;
 * link chưa có màn trỏ vào trang chờ (`onluyenv4.routes.ts`). Bỏ các nhánh
 * riêng của loop-web (gói dùng thử, IELTS theo trường, đối tác MOBIEDU…).
 *
 * `id` mục gốc = đoạn đầu URL sau `/onluyenv4/`, hoặc đoạn đó + `-<đuôi>` khi
 * nhiều mục gốc cùng một nhánh URL (spec `nav-menus.spec.ts`).
 */

/** Học sinh — `SchoolStudentFeatures` + `settingsStudent`. */
export const STUDENT_MENU: AppNavConfig = {
  /**
   * Thanh đáy MOBILE — id theo đúng thứ tự hiện, độc lập với thứ tự desktop
   * (`groups`). Sửa danh sách này để sắp lại; tối đa 4 ô (+ nút Menu).
   * Nhận mục mọi cấp có `route` và không có con. Hiện: Trang chủ · Trực tuyến · Bài tập · Ôn tập hè.
   */
  mobileBar: ['home-students', 'live-classes', 'assignments', 'summer-review'],
  groups: [
    {
      section: 'main',
      items: [
        {
          id: 'home-students',
          label: 'Trang chủ',
          icon: 'solar:home-2-bold-duotone',
          route: '/onluyenv4/home-students',
        },
        {
          id: 'classes',
          label: 'Lớp học số',
          icon: 'solar:calendar-add-bold-duotone',
          route: '/onluyenv4/classes',
          children: [
            {
              id: 'classes-mine',
              label: 'Lớp của tôi',
              icon: '',
              route: '/onluyenv4/classes/mine',
            },
            {
              id: 'classes-ielts',
              label: 'Nhiệm vụ IELTS',
              icon: '',
              route: '/onluyenv4/classes/ielts-tasks',
            },
          ],
        },
        {
          id: 'live-classes',
          label: 'Lớp học trực tuyến',
          icon: 'solar:videocamera-bold-duotone',
          route: '/onluyenv4/live-classes',
          shortLabel: 'Trực tuyến',
        },
        {
          id: 'assignments',
          label: 'Bài tập',
          icon: 'solar:clipboard-list-bold-duotone',
          route: '/onluyenv4/assignments',
        },
        /**
         * Bài giảng · Tự luyện · Kiểm tra · Đấu trí · Câu hỏi đã đánh dấu ·
         * Phòng thí nghiệm — SÁU mục cấp một, đúng thứ tự sáu ô của màn hub
         * Tự học cũ (người dùng chốt 2026-12-22).
         *
         * Mục cha "Tự học" đã bỏ: học sinh vào thẳng từng màn, không qua một
         * lần bung menu. URL GIỮ NGUYÊN nhánh `/onluyenv4/self-study/…` —
         * đổi URL là việc khác, kéo theo e2e, tài liệu và liên kết đã phát ra.
         * Vì vậy `id` ba mục đầu KHÔNG trùng đoạn đầu URL mà mang tiền tố
         * `self-study-`; `nav-menus.spec.ts` nhận dạng tiền tố này.
         */
        {
          id: 'self-study-lessons',
          label: 'Bài giảng',
          icon: 'solar:play-circle-bold-duotone',
          route: '/onluyenv4/self-study/lessons',
        },
        {
          id: 'self-study-practice',
          label: 'Tự luyện',
          icon: 'solar:pen-new-square-bold-duotone',
          route: '/onluyenv4/self-study/practice',
        },
        {
          id: 'self-study-tests',
          label: 'Kiểm tra',
          icon: 'solar:clipboard-check-bold-duotone',
          route: '/onluyenv4/self-study/tests',
        },
        {
          id: 'quiz-battle',
          label: 'Đấu trí',
          icon: 'solar:gamepad-bold-duotone',
          route: '/onluyenv4/quiz-battle',
        },
        {
          id: 'bookmarks',
          label: 'Câu hỏi đã đánh dấu',
          icon: 'solar:bookmark-bold-duotone',
          route: '/onluyenv4/bookmarks',
          shortLabel: 'Đã đánh dấu',
        },
        {
          id: 'laboratory',
          label: 'Phòng thí nghiệm',
          icon: 'solar:test-tube-bold-duotone',
          route: '/onluyenv4/laboratory',
        },
        {
          id: 'summer-review',
          label: 'Ôn tập hè',
          icon: 'solar:sun-2-bold-duotone',
          route: '/onluyenv4/summer-review',
        },
        {
          id: 'plus',
          label: 'Ôn luyện Plus',
          icon: 'solar:crown-star-bold-duotone',
          route: '/onluyenv4/plus',
        },
        {
          id: 'ai-convo',
          label: 'AI Convo',
          icon: 'solar:chat-round-bold-duotone',
          route: '/onluyenv4/ai-convo',
        },
      ],
    },
    {
      section: 'footer',
      items: [
        {
          id: 'progress',
          label: 'Tiến trình học tập',
          icon: 'solar:chart-2-bold-duotone',
          route: '/onluyenv4/progress',
        },
        {
          id: 'activation-codes',
          label: 'Mã kích hoạt',
          icon: 'solar:hashtag-circle-bold-duotone',
          route: '/onluyenv4/activation-codes',
        },
        {
          id: 'support',
          label: 'Hướng dẫn & Hỗ trợ',
          icon: 'solar:question-circle-bold-duotone',
          route: '/onluyenv4/support',
        },
      ],
    },
  ],
};
