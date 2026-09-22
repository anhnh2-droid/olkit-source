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
          { id: 'lop-hoc-so', label: 'Lớp học số', icon: 'solar:calendar-add-bold-duotone' },
          { id: 'hoc-lieu-so', label: 'Học liệu số', icon: 'lucide:sticky-notes' },
          { id: 'lich-hoc', label: 'Lịch học trực tuyến', icon: 'lucide:calendar' },
          { id: 'lop-truc-tuyen', label: 'Lớp học trực tuyến', icon: 'lucide:video' },
          { id: 'tu-hoc', label: 'Tự học', icon: 'lucide:lightbulb' },
          { id: 'plus', label: 'Ôn luyện Plus', icon: 'lucide:crown' },
          { id: 'cuoc-thi', label: 'Cuộc thi', icon: 'lucide:trophy' },
          { id: 'ai-convo', label: 'AI Convo', icon: 'solar:chat-round-bold-duotone' },
        ],
      },
      {
        section: 'footer',
        items: [
          { id: 'tien-trinh', label: 'Tiến trình học tập', icon: 'lucide:chart-bar' },
          { id: 'ma-kich-hoat', label: 'Mã kích hoạt', icon: 'mynaui:hash-circle' },
          { id: 'ho-tro', label: 'Hướng dẫn & Hỗ trợ', icon: 'solar:question-circle-bold-duotone' },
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
          { id: 'trang-chu', label: 'Trang chủ', icon: 'solar:home-2-bold-duotone' },
          { id: 'lop-hoc-so', label: 'Lớp học số', icon: 'solar:calendar-add-bold-duotone' },
          { id: 'lop-truc-tuyen', label: 'Lớp học trực tuyến', icon: 'lucide:video' },
          { id: 'xay-dung-hoc-lieu', label: 'Xây dựng học liệu số', icon: 'lucide:sticky-notes' },
          { id: 'kiem-tra', label: 'Kiểm tra, đánh giá', icon: 'lucide:clipboard-check' },
          { id: 'chuyen-mon', label: 'Quản lý chuyên môn', icon: 'solar:medal-star-bold-duotone' },
          {
            id: 'lop-chu-nhiem',
            label: 'Lớp chủ nhiệm',
            icon: 'solar:users-group-rounded-bold-duotone',
          },
          { id: 'ai-convo', label: 'AI Convo', icon: 'solar:chat-round-bold-duotone' },
        ],
      },
      {
        section: 'footer',
        items: [
          { id: 'bao-cao', label: 'Báo cáo, Thống kê', icon: 'lucide:chart-pie' },
          { id: 'thanh-toan', label: 'Theo dõi thanh toán', icon: 'lucide:clipboard-list' },
          { id: 'ho-tro', label: 'Hướng dẫn & Hỗ trợ', icon: 'solar:question-circle-bold-duotone' },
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
          { id: 'ket-qua', label: 'Kết quả học tập', icon: 'lucide:chart-bar' },
          { id: 'hoat-dong', label: 'Hoạt động', icon: 'lucide:clipboard-list' },
          { id: 'tien-do', label: 'Tiến độ hoạt động', icon: 'lucide:chart-pie' },
          { id: 'ket-qua-lop', label: 'Kết quả trên lớp', icon: 'lucide:sticky-notes' },
          { id: 'ket-qua-tu-hoc', label: 'Kết quả tự học', icon: 'lucide:lightbulb' },
          { id: 'plus', label: 'Ôn luyện Plus', icon: 'lucide:crown' },
        ],
      },
      {
        section: 'footer',
        items: [
          { id: 'tien-trinh', label: 'Tiến trình học tập', icon: 'lucide:chart-bar' },
          { id: 'ma-kich-hoat', label: 'Mã kích hoạt', icon: 'mynaui:hash-circle' },
          { id: 'ho-tro', label: 'Hướng dẫn & Hỗ trợ', icon: 'solar:question-circle-bold-duotone' },
        ],
      },
    ],
    user: { name: 'Trần Minh Đức', subtitle: 'phuhuynh.demo@onluyen.vn' },
  },
};
