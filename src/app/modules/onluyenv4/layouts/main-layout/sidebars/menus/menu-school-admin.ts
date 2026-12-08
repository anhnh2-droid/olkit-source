import type { AppNavConfig } from '@edmicro/olkit/app-nav';

/**
 * Menu Quản trị trường.
 *
 * Chuyển từ `code-demo/features/school-admin.ts` (sidebar loop-web). Icon SVG của
 * loop-web (`/assets/svg-v3/nav-bar/*.svg`) đổi sang icon Solar tương ứng;
 * link chưa có màn trỏ vào trang chờ (`onluyenv4.routes.ts`). Bỏ các nhánh
 * riêng của loop-web (gói dùng thử, IELTS theo trường, đối tác MOBIEDU…).
 *
 * `id` mục gốc = đoạn đầu URL sau `/onluyenv4/` (spec `nav-menus.spec.ts`).
 */

/** Quản trị trường (không gian "Quản trị") — `SCHOOL_ADMIN_MENU`: 5 nhóm có tiêu đề, menu con tới 3 cấp. */
export const SCHOOL_ADMIN_MENU: AppNavConfig = {
  /**
   * Thanh đáy MOBILE — id theo đúng thứ tự hiện, độc lập với thứ tự desktop
   * (`groups`). Sửa danh sách này để sắp lại; tối đa 4 ô (+ nút Menu).
   * Nhận mục mọi cấp có `route` và không có con. Hiện: Thời khoá biểu · Kỳ thi · IELTS · BC bài giảng.
   */
  mobileBar: ['timetable', 'exams', 'ielts-exams', 'course-report'],
  groups: [
    {
      section: 'main',
      label: 'Quản lý hệ thống',
      items: [
        {
          id: 'system',
          label: 'Quản lý hệ thống',
          icon: 'solar:server-square-bold-duotone',
          route: '/onluyenv4/system',
          children: [
            {
              id: 'system-settings',
              label: 'Cấu hình - Cài đặt',
              icon: '',
              route: '/onluyenv4/system/settings',
            },
          ],
        },
      ],
    },
    {
      section: 'main',
      label: 'Quản lý trường học',
      items: [
        {
          id: 'school-accounts',
          label: 'Quản lý tài khoản',
          icon: 'solar:user-id-bold-duotone',
          route: '/onluyenv4/school-accounts',
          children: [
            {
              id: 'school-accounts-import',
              label: 'Nạp dữ liệu trường',
              icon: '',
              route: '/onluyenv4/school-accounts/import',
            },
            {
              id: 'school-accounts-teachers',
              label: 'Quản lý giáo viên',
              icon: '',
              route: '/onluyenv4/school-accounts/teachers',
            },
            {
              id: 'school-accounts-students',
              label: 'Quản lý học sinh',
              icon: '',
              route: '/onluyenv4/school-accounts/students',
            },
            {
              id: 'school-accounts-roles',
              label: 'Quản lý phân quyền',
              icon: '',
              route: '/onluyenv4/school-accounts/roles',
            },
          ],
        },
        {
          id: 'school-classes',
          label: 'Quản lý lớp',
          icon: 'solar:users-group-rounded-bold-duotone',
          route: '/onluyenv4/school-classes',
          children: [
            {
              id: 'school-classes-homeroom',
              label: 'Theo giáo viên chủ nhiệm',
              icon: '',
              route: '/onluyenv4/school-classes/homeroom',
            },
            {
              id: 'school-classes-subject',
              label: 'Theo giáo viên bộ môn',
              icon: '',
              route: '/onluyenv4/school-classes/subject',
            },
            {
              id: 'school-classes-virtual',
              label: 'Lớp học tương tác',
              icon: '',
              route: '/onluyenv4/school-classes/virtual',
            },
          ],
        },
        {
          id: 'curriculum',
          label: 'QL môn học - giáo trình',
          icon: 'solar:book-2-bold-duotone',
          route: '/onluyenv4/curriculum',
          children: [
            {
              id: 'curriculum-subjects',
              label: 'Môn học',
              icon: '',
              route: '/onluyenv4/curriculum/subjects',
            },
            {
              id: 'curriculum-textbooks',
              label: 'Giáo trình',
              icon: '',
              route: '/onluyenv4/curriculum/textbooks',
            },
          ],
        },
        {
          id: 'timetable',
          label: 'Thời khoá biểu',
          icon: 'solar:calendar-mark-bold-duotone',
          route: '/onluyenv4/timetable',
        },
      ],
    },
    {
      section: 'main',
      label: 'Kiểm tra đánh giá',
      items: [
        {
          id: 'exams',
          label: 'Quản lý kỳ thi',
          shortLabel: 'Kỳ thi',
          icon: 'solar:clipboard-text-bold-duotone',
          route: '/onluyenv4/exams/list',
          activeRoutes: ['/onluyenv4/exams/detail'],
        },
        {
          id: 'ielts-exams',
          label: 'Kỳ thi IELTS',
          shortLabel: 'IELTS',
          icon: 'solar:diploma-verified-bold-duotone',
          route: '/onluyenv4/ielts-exams',
        },
      ],
    },
    {
      section: 'main',
      label: 'Báo cáo và thống kê',
      items: [
        {
          id: 'school-reports',
          label: 'Báo cáo',
          icon: 'solar:chart-square-bold-duotone',
          route: '/onluyenv4/school-reports',
          children: [
            {
              id: 'school-reports-assignment',
              label: 'Bài tập',
              icon: '',
              route: '/onluyenv4/school-reports/assignment',
              children: [
                {
                  id: 'school-reports-assignment-teacher',
                  label: 'Theo giáo viên',
                  icon: '',
                  route: '/onluyenv4/school-reports/assignment/teacher',
                },
                {
                  id: 'school-reports-assignment-class',
                  label: 'Theo lớp',
                  icon: '',
                  route: '/onluyenv4/school-reports/assignment/class',
                },
              ],
            },
            {
              id: 'school-reports-mastery',
              label: 'Tự luyện',
              icon: '',
              route: '/onluyenv4/school-reports/mastery',
              children: [
                {
                  id: 'school-reports-mastery-grade',
                  label: 'Theo mức độ thành thạo',
                  icon: '',
                  route: '/onluyenv4/school-reports/mastery/grade',
                },
                {
                  id: 'school-reports-mastery-attendance',
                  label: 'Theo chuyên cần',
                  icon: '',
                  route: '/onluyenv4/school-reports/mastery/attendance',
                },
                {
                  id: 'school-reports-mastery-students',
                  label: 'Theo học sinh',
                  icon: '',
                  route: '/onluyenv4/school-reports/mastery/students',
                },
              ],
            },
            {
              id: 'school-reports-export',
              label: 'Xuất file',
              icon: '',
              route: '/onluyenv4/school-reports/export',
            },
          ],
        },
        {
          id: 'exam-reports',
          label: 'Kiểm tra đánh giá',
          icon: 'solar:graph-new-bold-duotone',
          route: '/onluyenv4/exam-reports',
          children: [
            {
              id: 'exam-reports-group',
              label: 'Báo cáo kỳ thi',
              icon: '',
              route: '/onluyenv4/exam-reports/group',
            },
            {
              id: 'exam-reports-spectrum',
              label: 'Phổ điểm kỳ thi',
              icon: '',
              route: '/onluyenv4/exam-reports/score-spectrum',
            },
            {
              id: 'exam-reports-test',
              label: 'Báo cáo theo bài thi',
              icon: '',
              route: '/onluyenv4/exam-reports/test',
            },
            {
              id: 'exam-reports-class',
              label: 'Báo cáo theo lớp',
              icon: '',
              route: '/onluyenv4/exam-reports/class',
            },
          ],
        },
        {
          id: 'lms-hanoi-report',
          label: 'Trục LMS Hà Nội',
          icon: 'solar:global-bold-duotone',
          route: '/onluyenv4/lms-hanoi-report',
        },
      ],
    },
    {
      section: 'main',
      label: 'Báo cáo học liệu số',
      items: [
        {
          id: 'lms-report',
          label: 'Thống kê học liệu theo giáo viên',
          shortLabel: 'TK theo GV',
          icon: 'solar:users-group-rounded-bold-duotone',
          route: '/onluyenv4/lms-report',
        },
        {
          id: 'course-report',
          label: 'Báo cáo chi tiết bài giảng số',
          shortLabel: 'BC bài giảng',
          icon: 'solar:presentation-graph-bold-duotone',
          route: '/onluyenv4/course-report',
        },
        {
          id: 'document-report',
          label: 'Báo cáo chi tiết học liệu số',
          shortLabel: 'BC học liệu',
          icon: 'solar:document-text-bold-duotone',
          route: '/onluyenv4/document-report',
        },
      ],
    },
  ],
};
