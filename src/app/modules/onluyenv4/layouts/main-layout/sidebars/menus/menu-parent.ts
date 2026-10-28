import type { AppNavConfig } from '@edmicro/olkit/app-nav';

/**
 * Menu Phụ huynh — quyền riêng (`parent`), tách khỏi `menu-student.ts`
 * 2026-10-06 cho đủ mỗi vai một tệp.
 *
 * Chuyển từ `code-demo/features/student.ts` (`ParentFeatures`, sidebar
 * loop-web). Link chưa có màn trỏ vào trang chờ (`onluyenv4.routes.ts`).
 *
 * `id` mục gốc = đoạn đầu URL sau `/onluyenv4/` (spec `nav-menus.spec.ts`).
 */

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
