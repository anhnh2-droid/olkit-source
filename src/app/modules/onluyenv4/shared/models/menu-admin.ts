import type { AppNavConfig } from '@edmicro/olkit';

/**
 * Menu Ban giám hiệu (Hiệu trưởng / Hiệu phó).
 *
 * Chuyển từ `code-demo/features/admin.ts` (sidebar loop-web). Icon SVG của
 * loop-web (`/assets/svg-v3/nav-bar/*.svg`) đổi sang icon Solar tương ứng;
 * link chưa có màn trỏ vào trang chờ (`onluyenv4.routes.ts`). Bỏ các nhánh
 * riêng của loop-web (gói dùng thử, IELTS theo trường, đối tác MOBIEDU…).
 *
 * `id` mục gốc = đoạn đầu URL sau `/onluyenv4/` (spec `role.guard.spec.ts`).
 */

/** Ban giám hiệu — `AdminFeatures` (+ menu con `HTFeatures`) + `settingsAdmin`. */
export const ADMIN_MENU: AppNavConfig = {
  groups: [
    {
      section: 'main',
      items: [
        {
          id: 'home-admins',
          label: 'Trang chủ',
          icon: 'solar:home-2-bold-duotone',
          route: '/onluyenv4/home-admins',
        },
        {
          id: 'material-library',
          label: 'Kho học liệu số',
          icon: 'solar:library-bold-duotone',
          route: '/onluyenv4/material-library',
          shortLabel: 'Học liệu',
        },
        {
          id: 'department',
          label: 'Quản lý chuyên môn',
          icon: 'solar:case-round-bold-duotone',
          route: '/onluyenv4/department',
          children: [
            {
              id: 'department-lesson-plans',
              label: 'Kế hoạch bài dạy (duyệt giáo án)',
              icon: '',
              route: '/onluyenv4/department/lesson-plans',
            },
            {
              id: 'department-teacher-plans',
              label: 'Kế hoạch giáo dục (giáo viên)',
              icon: '',
              route: '/onluyenv4/department/teacher-plans',
            },
            {
              id: 'department-group-plans',
              label: 'Kế hoạch giáo dục (tổ chuyên môn)',
              icon: '',
              route: '/onluyenv4/department/group-plans',
            },
          ],
        },
        {
          id: 'admin-reports',
          label: 'Báo cáo thống kê',
          icon: 'solar:chart-2-bold-duotone',
          route: '/onluyenv4/admin-reports',
          shortLabel: 'Báo cáo',
        },
      ],
    },
    {
      section: 'footer',
      items: [
        {
          id: 'payments',
          label: 'Theo dõi thanh toán',
          icon: 'solar:wallet-money-bold-duotone',
          route: '/onluyenv4/payments',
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
  user: {
    name: 'Phạm Quốc Bảo',
    subtitle: 'hieutruong.demo@onluyen.vn',
  },
};
