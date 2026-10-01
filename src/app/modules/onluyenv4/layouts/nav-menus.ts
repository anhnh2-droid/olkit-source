import type { AppNavConfig } from '@edmicro/olkit';
import type { UserRole } from '../common/models/user-role';

/**
 * Danh sách menu ba quyền — DỮ LIỆU, không phải mã.
 *
 * Nội dung lấy đúng từ mô tả Figma `ol-app-nav` (#5303:30109). Để ở tệp riêng
 * vì đây là thứ nơi dùng thật sẽ thay: nạp từ API theo quyền tài khoản, hoặc
 * đọc từ tệp JSON. Component `ol-app-nav` không biết gì về ba quyền này.
 *
 * Icon dùng TÊN CÓ TIỀN TỐ BỘ (`lucide:crown`, `solar:home-2-bold-duotone`).
 * Tên trần chỉ tra được với 23 bí danh trong `aliasMap`; ngoài danh sách đó,
 * `crown` hay `lightbulb` đều là icon ma dù registry 13.062 khoá có chứa
 * chúng dưới dạng đủ tiền tố. Đo bằng `check:icons` trước khi ghi vào đây.
 */
// `UserRole`, `ROLE_LABELS` nằm ở `common/models/user-role.ts` — dùng chung cho
// menu, `CurrentUserService` và `auth/role.guard.ts`. Xuất lại để nơi cũ không vỡ.
export { ROLE_LABELS, type UserRole } from '../common/models/user-role';

export const NAV_MENUS: Record<UserRole, AppNavConfig> = {
  student: {
    groups: [
      {
        section: 'main',
        items: [
          {
            id: 'classes',
            route: '/onluyenv4/classes',
            label: 'Lớp học số',
            icon: 'solar:calendar-add-bold-duotone',
          },
          {
            id: 'materials',
            route: '/onluyenv4/materials',
            label: 'Học liệu số',
            icon: 'solar:notes-bold-duotone',
          },
          {
            id: 'schedule',
            route: '/onluyenv4/schedule',
            label: 'Lịch học trực tuyến',
            shortLabel: 'Lịch học',
            icon: 'solar:calendar-bold-duotone',
          },
          {
            id: 'live-classes',
            route: '/onluyenv4/live-classes',
            label: 'Lớp học trực tuyến',
            shortLabel: 'Trực tuyến',
            icon: 'solar:videocamera-bold-duotone',
          },
          {
            id: 'self-study',
            route: '/onluyenv4/self-study',
            label: 'Tự học',
            icon: 'solar:lightbulb-bold-duotone',
          },
          {
            id: 'plus',
            route: '/onluyenv4/plus',
            label: 'Ôn luyện Plus',
            icon: 'solar:crown-star-bold-duotone',
          },
          {
            id: 'contests',
            route: '/onluyenv4/contests',
            label: 'Cuộc thi',
            icon: 'solar:cup-star-bold-duotone',
          },
          {
            id: 'ai-convo',
            route: '/onluyenv4/ai-convo',
            label: 'AI Convo',
            icon: 'solar:chat-round-bold-duotone',
          },
        ],
      },
      {
        section: 'footer',
        items: [
          {
            id: 'progress',
            route: '/onluyenv4/progress',
            label: 'Tiến trình học tập',
            icon: 'solar:chart-2-bold-duotone',
          },
          {
            id: 'activation-codes',
            route: '/onluyenv4/activation-codes',
            label: 'Mã kích hoạt',
            icon: 'solar:hashtag-circle-bold-duotone',
          },
          {
            id: 'support',
            route: '/onluyenv4/support',
            label: 'Hướng dẫn & Hỗ trợ',
            icon: 'solar:question-circle-bold-duotone',
          },
        ],
      },
    ],
    user: { name: 'Nguyễn Nhật Linh', subtitle: 'hocsinh.demo@onluyen.vn' },
  },

  teacher: {
    groups: [
      {
        section: 'main',
        items: [
          {
            id: 'home',
            // Trang chủ là GỐC của khu, không phải một màn con. Để
            // `/onluyenv4/home` thì có hai đường dẫn cùng dẫn tới một
            // trang, và mục menu không bao giờ sáng khi ở gốc.
            route: '/onluyenv4',
            label: 'Trang chủ',
            icon: 'solar:home-2-bold-duotone',
          },
          {
            id: 'classes',
            route: '/onluyenv4/classes',
            label: 'Lớp học số',
            icon: 'solar:calendar-add-bold-duotone',
          },
          {
            id: 'live-classes',
            route: '/onluyenv4/live-classes',
            label: 'Lớp học trực tuyến',
            shortLabel: 'Trực tuyến',
            icon: 'solar:videocamera-bold-duotone',
          },
          {
            id: 'material-builder',
            route: '/onluyenv4/material-builder',
            label: 'Xây dựng học liệu số',
            shortLabel: 'Học liệu',
            icon: 'solar:notes-bold-duotone',
          },
          {
            id: 'assessments',
            route: '/onluyenv4/assessments',
            label: 'Kiểm tra, đánh giá',
            icon: 'solar:clipboard-check-bold-duotone',
          },
          {
            id: 'department',
            route: '/onluyenv4/department',
            label: 'Quản lý chuyên môn',
            icon: 'solar:medal-star-bold-duotone',
          },
          {
            id: 'homeroom',
            route: '/onluyenv4/homeroom',
            label: 'Lớp chủ nhiệm',
            icon: 'solar:users-group-rounded-bold-duotone',
          },
          {
            id: 'ai-convo',
            route: '/onluyenv4/ai-convo',
            label: 'AI Convo',
            icon: 'solar:chat-round-bold-duotone',
          },
        ],
      },
      {
        section: 'footer',
        items: [
          {
            id: 'reports',
            route: '/onluyenv4/reports',
            label: 'Báo cáo, Thống kê',
            icon: 'solar:pie-chart-bold-duotone',
          },
          {
            id: 'payments',
            route: '/onluyenv4/payments',
            label: 'Theo dõi thanh toán',
            icon: 'solar:clipboard-list-bold-duotone',
          },
          {
            id: 'support',
            route: '/onluyenv4/support',
            label: 'Hướng dẫn & Hỗ trợ',
            icon: 'solar:question-circle-bold-duotone',
          },
        ],
      },
    ],
    user: { name: 'Nguyễn Thị Lan', subtitle: 'giaovien.demo@onluyen.vn' },
  },

  parent: {
    groups: [
      {
        section: 'main',
        items: [
          {
            id: 'results',
            route: '/onluyenv4/results',
            label: 'Kết quả học tập',
            shortLabel: 'Kết quả',
            icon: 'solar:chart-2-bold-duotone',
          },
          {
            id: 'activities',
            route: '/onluyenv4/activities',
            label: 'Hoạt động',
            icon: 'solar:clipboard-list-bold-duotone',
          },
          {
            id: 'activity-progress',
            route: '/onluyenv4/activity-progress',
            label: 'Tiến độ hoạt động',
            shortLabel: 'Tiến độ',
            icon: 'solar:pie-chart-bold-duotone',
          },
          {
            id: 'class-results',
            route: '/onluyenv4/class-results',
            label: 'Kết quả trên lớp',
            shortLabel: 'Trên lớp',
            icon: 'solar:notes-bold-duotone',
          },
          {
            id: 'self-study-results',
            route: '/onluyenv4/self-study-results',
            label: 'Kết quả tự học',
            icon: 'solar:lightbulb-bold-duotone',
          },
          {
            id: 'plus',
            route: '/onluyenv4/plus',
            label: 'Ôn luyện Plus',
            icon: 'solar:crown-star-bold-duotone',
          },
        ],
      },
      {
        section: 'footer',
        items: [
          {
            id: 'progress',
            route: '/onluyenv4/progress',
            label: 'Tiến trình học tập',
            icon: 'solar:chart-2-bold-duotone',
          },
          {
            id: 'activation-codes',
            route: '/onluyenv4/activation-codes',
            label: 'Mã kích hoạt',
            icon: 'solar:hashtag-circle-bold-duotone',
          },
          {
            id: 'support',
            route: '/onluyenv4/support',
            label: 'Hướng dẫn & Hỗ trợ',
            icon: 'solar:question-circle-bold-duotone',
          },
        ],
      },
    ],
    user: { name: 'Trần Minh Đức', subtitle: 'phuhuynh.demo@onluyen.vn' },
  },
};
