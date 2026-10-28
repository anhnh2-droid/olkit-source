import type { AppNavConfig } from '@edmicro/olkit/app-nav';

/**
 * Menu Phòng / Sở giáo dục.
 *
 * Chuyển từ `code-demo/features/manager.ts` (sidebar loop-web). Icon SVG của
 * loop-web (`/assets/svg-v3/nav-bar/*.svg`) đổi sang icon Solar tương ứng;
 * link chưa có màn trỏ vào trang chờ (`onluyenv4.routes.ts`). Bỏ các nhánh
 * riêng của loop-web (gói dùng thử, IELTS theo trường, đối tác MOBIEDU…).
 *
 * `id` mục gốc = đoạn đầu URL sau `/onluyenv4/` (spec `nav-menus.spec.ts`).
 */

/** Phòng / Sở GD — `ManagerFeatures` + `settingsManager` + `settingUserManager`. */
export const MANAGER_MENU: AppNavConfig = {
  /**
   * Thanh đáy MOBILE — id theo đúng thứ tự hiện, độc lập với thứ tự desktop
   * (`groups`). Sửa danh sách này để sắp lại; tối đa 4 ô (+ nút Menu).
   * Nhận mục mọi cấp có `route` và không có con. Hiện: Bài giảng số · Học liệu số · Báo cáo · Đồng bộ.
   */
  mobileBar: ['elearning-approval', 'document-approval', 'manager-reports', 'data-sync'],
  groups: [
    {
      section: 'main',
      items: [
        {
          id: 'elearning-approval',
          label: 'Bài giảng số',
          icon: 'solar:presentation-graph-bold-duotone',
          route: '/onluyenv4/elearning-approval',
        },
        {
          id: 'document-approval',
          label: 'Học liệu số',
          icon: 'solar:documents-bold-duotone',
          route: '/onluyenv4/document-approval',
        },
        {
          id: 'manager-reports',
          label: 'Báo cáo, thống kê',
          icon: 'solar:chart-2-bold-duotone',
          route: '/onluyenv4/manager-reports',
          shortLabel: 'Báo cáo',
        },
        {
          id: 'data-sync',
          label: 'Đồng bộ CSDL TP.HCM',
          icon: 'solar:refresh-circle-bold-duotone',
          route: '/onluyenv4/data-sync',
          shortLabel: 'Đồng bộ',
        },
      ],
    },
    {
      section: 'footer',
      items: [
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
