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
