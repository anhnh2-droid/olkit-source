/** Kiểu trang chủ giáo viên — chỉ kiểu và hằng, không logic. */

/** Một slide trong banner carousel. */
export interface BannerSlide {
  /** Khoá bền, dùng cho `track`. */
  id: string;
  /** Nhãn nhỏ trên slide, ví dụ “Mới”. */
  tag: string;
  /** Tiêu đề slide. */
  title: string;
  /** Mô tả ngắn dưới tiêu đề. */
  description: string;
  /** Chữ trên nút CTA. */
  action: string;
}

/** Tone màu của thẻ học liệu — ánh xạ sang nền soft của token, không hex. */
export type ResourceTone = 'brand' | 'success' | 'warning' | 'danger' | 'info';

/** Một loại học liệu trong lưới tab mặc định. */
export interface ResourceCategory {
  /** Khoá bền, dùng cho `track` và ánh xạ đích điều hướng. */
  id: string;
  /** Tiêu đề thẻ. */
  title: string;
  /** Số lượng mẫu. */
  count: number;
  /** Đơn vị của số lượng, sửa theo từng loại (không dùng chung một từ). */
  unit: string;
  /** Tone màu panel — xem `TONE_PANEL_CLASS` trong `resource-grid.ts`. */
  tone: ResourceTone;
  /** Tên icon Solar đã đăng ký qua `provideOlIcons`. */
  icon: string;
}

/** Một công cụ trợ lý AI. */
export interface AiTool {
  /** Khoá bền, dùng cho `track`. */
  id: string;
  /** Tiêu đề công cụ. */
  title: string;
  /** Mô tả ngắn dưới tiêu đề. */
  description: string;
  /**
   * Tên icon Solar đã đăng ký qua `provideOlIcons` (dạng snake_case như
   * `solar_clipboard_list_bold_duotone`) — bảng đề xuất ở spec §3, chờ user chốt.
   */
  icon: string;
}

/** Một nhóm công cụ trợ lý AI. */
export interface AiToolGroup {
  /** Khoá bền, dùng cho `track` và ánh xạ đích điều hướng. */
  id: string;
  /** Tiêu đề nhóm. */
  title: string;
  /** Công cụ trong nhóm. */
  tools: AiTool[];
}

/** Một hoạt động lớp. */
export interface ClassActivity {
  /** Khoá bền, dùng cho `track`. */
  id: string;
  /** Tiêu đề hoạt động. */
  title: string;
  /** Mô tả ngắn dưới tiêu đề. */
  description: string;
}

/** Một hàng tạo mới trong cột bài tập. */
export interface AssignmentCreation {
  /** Khoá bền, dùng cho `track` và ánh xạ đích điều hướng. */
  id: string;
  /** Nhãn hàng. */
  label: string;
  /** Nguồn tạo, ví dụ “Từ ngân hàng đề”. */
  source: string;
}

/** Trạng thái bài tập của giáo viên theo hạn. */
export type TeacherAssignmentStatus = 'open' | 'overdue';

/** Một bài tập trong cột bài tập-nhiệm vụ (đã đổi độ lệch ra ngày thật). */
export interface TeacherAssignment {
  /** Khoá bền, dùng cho `track`. */
  id: string;
  /** Lớp và môn, ví dụ “12A - Toán”. */
  classSubject: string;
  /** Tên bài tập. */
  lessonTitle: string;
  /** Hạn nộp, epoch **giây** — đổi từ `dueInDays` lúc đọc JSON. */
  dueDate: number;
  /** Tỉ lệ đã nộp, 0–100. */
  submittedPercent: number;
  /** Trạng thái suy từ hạn: quá hạn thì `overdue`, còn lại `open`. */
  status: TeacherAssignmentStatus;
}
