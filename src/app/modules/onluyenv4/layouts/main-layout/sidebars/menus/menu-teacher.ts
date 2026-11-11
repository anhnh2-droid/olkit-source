import type { AppNavConfig } from '@edmicro/olkit/app-nav';

/**
 * Menu Giáo viên.
 *
 * Chuyển từ `code-demo/features/teacher.ts` (sidebar loop-web). Icon SVG của
 * loop-web (`/assets/svg-v3/nav-bar/*.svg`) đổi sang icon Solar tương ứng;
 * link chưa có màn trỏ vào trang chờ (`onluyenv4.routes.ts`). Bỏ các nhánh
 * riêng của loop-web (gói dùng thử, IELTS theo trường, đối tác MOBIEDU…).
 *
 * `id` mục gốc = đoạn đầu URL sau `/onluyenv4/` (spec `nav-menus.spec.ts`).
 */

/** Giáo viên — `SchoolTeacherFeatures` + `settingsTeacher` + `settingUserTeacher`. */
export const TEACHER_MENU: AppNavConfig = {
  /**
   * Thanh đáy MOBILE — id theo đúng thứ tự hiện, độc lập với thứ tự desktop
   * (`groups`). Sửa danh sách này để sắp lại; tối đa 4 ô (+ nút Menu).
   * Nhận mục mọi cấp có `route` và không có con. Hiện: Trang chủ · Lớp học số · Trực tuyến · Học liệu.
   */
  mobileBar: ['home-teachers', 'classes', 'live-classes', 'material-builder'],
  groups: [
    {
      section: 'main',
      items: [
        {
          id: 'home-teachers',
          label: 'Trang chủ',
          icon: 'solar:home-2-bold-duotone',
          route: '/onluyenv4/home-teachers',
        },
        {
          id: 'classes',
          label: 'Lớp học số',
          icon: 'solar:calendar-add-bold-duotone',
          route: '/onluyenv4/classes',
        },
        {
          id: 'live-classes',
          label: 'Lớp học trực tuyến',
          icon: 'solar:videocamera-bold-duotone',
          route: '/onluyenv4/live-classes',
          shortLabel: 'Trực tuyến',
        },
        {
          id: 'material-builder',
          label: 'Xây dựng học liệu số',
          icon: 'solar:folder-with-files-bold-duotone',
          route: '/onluyenv4/material-builder',
          shortLabel: 'Học liệu',
        },
        {
          id: 'assessments',
          label: 'Kiểm tra, đánh giá',
          icon: 'solar:clipboard-text-bold-duotone',
          route: '/onluyenv4/assessments',
        },
        {
          id: 'ielts',
          label: 'Luyện thi IELTS',
          icon: 'solar:square-academic-cap-bold-duotone',
          route: '/onluyenv4/ielts',
        },
        {
          id: 'department',
          label: 'Quản lý chuyên môn',
          icon: 'solar:case-round-bold-duotone',
          route: '/onluyenv4/department',
        },
        {
          id: 'homeroom',
          label: 'Lớp chủ nhiệm',
          icon: 'solar:users-group-rounded-bold-duotone',
          route: '/onluyenv4/homeroom',
        },
        {
          id: 'ai-convo',
          label: 'AI Convo',
          icon: 'solar:chat-round-bold-duotone',
          route: '/onluyenv4/ai-convo',
        },
        {
          id: 'ai-assistant',
          label: 'Trợ lý AI',
          icon: 'solar:magic-stick-3-bold-duotone',
          route: '/onluyenv4/ai-assistant',
          extraText: 'beta',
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
          id: 'reports',
          label: 'Báo cáo, thống kê',
          icon: 'solar:chart-2-bold-duotone',
          route: '/onluyenv4/reports',
          /**
           * Báo cáo bài tập GVBM (Figma ke8FYL5EYYbjClVbQCwO2X `552:5181`) thuộc
           * nhóm Báo cáo, thống kê của giáo viên — người dùng chốt 2026-11-10.
           */
          children: [
            {
              id: 'reports-teaching',
              label: 'Báo cáo giảng dạy',
              icon: '',
              route: '/onluyenv4/reports/teaching',
            },
            {
              id: 'reports-assignments',
              label: 'Báo cáo bài tập',
              icon: '',
              route: '/onluyenv4/reports/assignments',
            },
          ],
        },
        {
          id: 'plus',
          label: 'Ôn luyện Plus',
          icon: 'solar:crown-star-bold-duotone',
          route: '/onluyenv4/plus',
        },
        {
          id: 'laboratory',
          label: 'Phòng thí nghiệm',
          icon: 'solar:test-tube-bold-duotone',
          route: '/onluyenv4/laboratory',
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
