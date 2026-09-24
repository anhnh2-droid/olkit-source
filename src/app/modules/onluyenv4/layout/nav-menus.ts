import type { AppNavConfig } from '@edmicro/olkit';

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
export type UserRole = 'student' | 'teacher' | 'parent';

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Học sinh',
  teacher: 'Giáo viên',
  parent: 'Phụ huynh',
};

export const NAV_MENUS: Record<UserRole, AppNavConfig> = {
  student: {
    groups: [
      {
        section: 'main',
        items: [
          {
            id: 'lop-hoc-so',
            route: '/onluyenv4/lop-hoc-so',
            label: 'Lớp học số',
            icon: 'solar:calendar-add-bold-duotone',
          },
          {
            id: 'hoc-lieu-so',
            route: '/onluyenv4/hoc-lieu-so',
            label: 'Học liệu số',
            icon: 'solar:notes-bold-duotone',
          },
          {
            id: 'lich-hoc',
            route: '/onluyenv4/lich-hoc',
            label: 'Lịch học trực tuyến',
            shortLabel: 'Lịch học',
            icon: 'solar:calendar-bold-duotone',
          },
          {
            id: 'lop-truc-tuyen',
            route: '/onluyenv4/lop-truc-tuyen',
            label: 'Lớp học trực tuyến',
            shortLabel: 'Trực tuyến',
            icon: 'solar:videocamera-bold-duotone',
          },
          {
            id: 'tu-hoc',
            route: '/onluyenv4/tu-hoc',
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
            id: 'cuoc-thi',
            route: '/onluyenv4/cuoc-thi',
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
            id: 'tien-trinh',
            route: '/onluyenv4/tien-trinh',
            label: 'Tiến trình học tập',
            icon: 'solar:chart-2-bold-duotone',
          },
          {
            id: 'ma-kich-hoat',
            route: '/onluyenv4/ma-kich-hoat',
            label: 'Mã kích hoạt',
            icon: 'solar:hashtag-circle-bold-duotone',
          },
          {
            id: 'ho-tro',
            route: '/onluyenv4/ho-tro',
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
            id: 'trang-chu',
            // Trang chủ là GỐC của khu, không phải một màn con. Để
            // `/onluyenv4/trang-chu` thì có hai đường dẫn cùng dẫn tới một
            // trang, và mục menu không bao giờ sáng khi ở gốc.
            route: '/onluyenv4',
            label: 'Trang chủ',
            icon: 'solar:home-2-bold-duotone',
          },
          {
            id: 'lop-hoc-so',
            route: '/onluyenv4/lop-hoc-so',
            label: 'Lớp học số',
            icon: 'solar:calendar-add-bold-duotone',
          },
          {
            id: 'lop-truc-tuyen',
            route: '/onluyenv4/lop-truc-tuyen',
            label: 'Lớp học trực tuyến',
            shortLabel: 'Trực tuyến',
            icon: 'solar:videocamera-bold-duotone',
          },
          {
            id: 'xay-dung-hoc-lieu',
            route: '/onluyenv4/xay-dung-hoc-lieu',
            label: 'Xây dựng học liệu số',
            shortLabel: 'Học liệu',
            icon: 'solar:notes-bold-duotone',
          },
          {
            id: 'kiem-tra',
            route: '/onluyenv4/kiem-tra',
            label: 'Kiểm tra, đánh giá',
            icon: 'solar:clipboard-check-bold-duotone',
          },
          {
            id: 'chuyen-mon',
            route: '/onluyenv4/chuyen-mon',
            label: 'Quản lý chuyên môn',
            icon: 'solar:medal-star-bold-duotone',
          },
          {
            id: 'lop-chu-nhiem',
            route: '/onluyenv4/lop-chu-nhiem',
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
            id: 'bao-cao',
            route: '/onluyenv4/bao-cao',
            label: 'Báo cáo, Thống kê',
            icon: 'solar:pie-chart-bold-duotone',
          },
          {
            id: 'thanh-toan',
            route: '/onluyenv4/thanh-toan',
            label: 'Theo dõi thanh toán',
            icon: 'solar:clipboard-list-bold-duotone',
          },
          {
            id: 'ho-tro',
            route: '/onluyenv4/ho-tro',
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
            id: 'ket-qua',
            route: '/onluyenv4/ket-qua',
            label: 'Kết quả học tập',
            shortLabel: 'Kết quả',
            icon: 'solar:chart-2-bold-duotone',
          },
          {
            id: 'hoat-dong',
            route: '/onluyenv4/hoat-dong',
            label: 'Hoạt động',
            icon: 'solar:clipboard-list-bold-duotone',
          },
          {
            id: 'tien-do',
            route: '/onluyenv4/tien-do',
            label: 'Tiến độ hoạt động',
            shortLabel: 'Tiến độ',
            icon: 'solar:pie-chart-bold-duotone',
          },
          {
            id: 'ket-qua-lop',
            route: '/onluyenv4/ket-qua-lop',
            label: 'Kết quả trên lớp',
            shortLabel: 'Trên lớp',
            icon: 'solar:notes-bold-duotone',
          },
          {
            id: 'ket-qua-tu-hoc',
            route: '/onluyenv4/ket-qua-tu-hoc',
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
            id: 'tien-trinh',
            route: '/onluyenv4/tien-trinh',
            label: 'Tiến trình học tập',
            icon: 'solar:chart-2-bold-duotone',
          },
          {
            id: 'ma-kich-hoat',
            route: '/onluyenv4/ma-kich-hoat',
            label: 'Mã kích hoạt',
            icon: 'solar:hashtag-circle-bold-duotone',
          },
          {
            id: 'ho-tro',
            route: '/onluyenv4/ho-tro',
            label: 'Hướng dẫn & Hỗ trợ',
            icon: 'solar:question-circle-bold-duotone',
          },
        ],
      },
    ],
    user: { name: 'Trần Minh Đức', subtitle: 'phuhuynh.demo@onluyen.vn' },
  },
};
