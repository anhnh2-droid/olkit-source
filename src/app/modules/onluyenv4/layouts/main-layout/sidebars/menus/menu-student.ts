import type { AppNavConfig } from '@edmicro/olkit';

/**
 * Menu Học sinh và Phụ huynh.
 *
 * Chuyển từ `code-demo/features/student.ts` (sidebar loop-web). Icon SVG của
 * loop-web (`/assets/svg-v3/nav-bar/*.svg`) đổi sang icon Solar tương ứng;
 * link chưa có màn trỏ vào trang chờ (`onluyenv4.routes.ts`). Bỏ các nhánh
 * riêng của loop-web (gói dùng thử, IELTS theo trường, đối tác MOBIEDU…).
 *
 * `id` mục gốc = đoạn đầu URL sau `/onluyenv4/` (spec `nav-menus.spec.ts`).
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
        {
          id: 'self-study',
          label: 'Tự học',
          icon: 'solar:lightbulb-bold-duotone',
          route: '/onluyenv4/self-study',
          children: [
            {
              id: 'self-study-lessons',
              label: 'Bài giảng',
              icon: '',
              route: '/onluyenv4/self-study/lessons',
            },
            {
              id: 'self-study-practice',
              label: 'Tự luyện',
              icon: '',
              route: '/onluyenv4/self-study/practice',
            },
            {
              id: 'self-study-tests',
              label: 'Kiểm tra',
              icon: '',
              route: '/onluyenv4/self-study/tests',
            },
          ],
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

/** Phụ huynh — `ParentFeatures`. */
export const PARENT_MENU: AppNavConfig = {
  /**
   * Thanh đáy MOBILE — id theo đúng thứ tự hiện, độc lập với thứ tự desktop
   * (`groups`). Sửa danh sách này để sắp lại; tối đa 4 ô (+ nút Menu).
   * Nhận mục mọi cấp có `route` và không có con. Hiện: Thời khoá biểu · Kết quả học tập · Hoạt động · Tiến độ.
   */
  mobileBar: ['schedule', 'results', 'activities', 'activity-progress'],
  groups: [
    {
      section: 'main',
      items: [
        {
          id: 'schedule',
          label: 'Thời khoá biểu',
          icon: 'solar:calendar-bold-duotone',
          route: '/onluyenv4/schedule',
        },
        {
          id: 'results',
          label: 'Kết quả học tập',
          icon: 'solar:diploma-verified-bold-duotone',
          route: '/onluyenv4/results',
        },
        {
          id: 'activities',
          label: 'Hoạt động',
          icon: 'solar:graph-new-bold-duotone',
          route: '/onluyenv4/activities',
        },
        {
          id: 'activity-progress',
          label: 'Tiến độ học tập',
          icon: 'solar:chart-square-bold-duotone',
          route: '/onluyenv4/activity-progress',
          shortLabel: 'Tiến độ',
        },
        {
          id: 'class-results',
          label: 'Kết quả trên lớp',
          icon: 'solar:clipboard-check-bold-duotone',
          route: '/onluyenv4/class-results',
        },
        {
          id: 'self-study-results',
          label: 'Kết quả tự học',
          icon: 'solar:notebook-bookmark-bold-duotone',
          route: '/onluyenv4/self-study-results',
        },
      ],
    },
    {
      section: 'footer',
      items: [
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
