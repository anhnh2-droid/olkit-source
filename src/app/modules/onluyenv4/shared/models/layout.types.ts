/** Một thông báo ở chuông trên header. */
export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  /** Epoch **giây**. */
  time: number;
  isRead: boolean;
  /** Đường dẫn mở khi bấm. Rỗng thì thông báo chỉ để đọc. */
  link?: string;
  /** Mã loại, ví dụ `Assign_Class_Student`. Dùng để chọn icon. */
  typeNotification?: string;
  /**
   * Nhóm trong panel: `'today'` → mục HÔM NAY, `'earlier'` → mục TRƯỚC ĐÓ.
   * Ghi sẵn trong dữ liệu — không suy từ `time` (ảnh thiết kế có tin "2 giờ"
   * vẫn nằm ở TRƯỚC ĐÓ). Vắng thì coi như HÔM NAY.
   */
  group?: 'today' | 'earlier';
  /** Dòng thứ hai trong panel, ví dụ `Hạn nộp: 04/09/2026 16:15`. */
  deadline?: string;
  /**
   * Nhãn thời gian hiện bên phải tiêu đề, ví dụ `3 giờ`, `12/03`.
   * Dữ liệu mẫu ghi sẵn theo ảnh thiết kế; vắng thì tính tương đối từ `time`.
   */
  timeLabel?: string;
}

/** Một ngày trong chuỗi ngày học. */
export interface StreakDayItem {
  /** Ngày dạng `YYYY-MM-DD`, giờ địa phương. */
  date: string;
  /** Hôm đó có học không. */
  isDone: boolean;
}

/** Chuỗi ngày học cho nút lửa ở header. */
export interface StreakReport {
  /** Số ngày liên tiếp tính tới hôm nay. `0` = chuỗi đã đứt. */
  currentStreak: number;
  /** Chuỗi dài nhất trong lịch sử. */
  longestStreak: number;
  /** Đúng bảy phần tử, cũ nhất trước. */
  days: StreakDayItem[];
}

/**
 * Một ô trong dải bảy ngày, đã sẵn sàng để vẽ.
 *
 * Khác `StreakDayItem` (`date: string`, `isDone`): đây là kiểu VIEW, nhãn đã
 * dịch sang tiếng Việt và cờ `today` đã tính sẵn.
 */
export interface StreakDay {
  /** Nhãn hiện dưới ô: "T3".."CN", riêng hôm nay là "Nay". */
  label: string;
  /** Hôm đó có học không. */
  done: boolean;
  /** Đúng một ngày trong bảy ngày là hôm nay. */
  today: boolean;
}
