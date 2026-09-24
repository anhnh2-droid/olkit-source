/**
 * Kiểu dữ liệu cho `ol-app-nav` — menu điều hướng Ôn Luyện.
 *
 * Tách riêng khỏi component để nơi dùng khai được danh sách menu ở bất kỳ đâu:
 * hằng số trong mã, tệp JSON, hoặc trả về từ API theo quyền tài khoản. Component
 * KHÔNG nhúng sẵn danh sách nào — ba quyền Học sinh · Giáo viên · Phụ huynh đều
 * là dữ liệu truyền vào.
 *
 * Figma `ol-app-nav` (#5303:30109) mô tả ba quyền, nhưng đó là NỘI DUNG mẫu,
 * không phải ràng buộc của component. Thêm quyền thứ tư chỉ là thêm một mảng.
 */

/** Một mục trong menu. */
export interface AppNavItem {
  /**
   * Khoá định danh, dùng để đánh dấu mục đang chọn.
   *
   * Tách khỏi `route` vì một mục có thể không có đường dẫn (mở hộp thoại, gọi
   * hàm), và hai mục có thể trỏ cùng route với tham số khác nhau.
   */
  id: string;

  /** Chữ hiển thị. Ở trạng thái thu gọn, chữ này thành tên trợ năng. */
  label: string;

  /**
   * Nhãn rút gọn cho chỗ hẹp — navbar đáy trên mobile.
   *
   * Đo ở 375px: navbar 5 ô, mỗi ô 75px. Nhãn dài hơn ~10 ký tự bị cắt cụt
   * ("Lịch học trực tuyến" cần 95px), và 8/15 nhãn của ba quyền mẫu vượt
   * ngưỡng đó — tức không phải ca hiếm.
   *
   * Rút tự động bằng thuật toán ra chữ vô nghĩa, nên để nơi dùng tự đặt.
   * Bỏ trống thì dùng `label`; chỗ hẹp vẫn nên đặt cho chắc.
   *
   * KHÔNG thay `label` ở tooltip và trợ năng — hai chỗ đó vẫn đọc tên đầy đủ.
   */
  shortLabel?: string;

  /** Tên icon theo `OlIconService` — dạng ngắn (`star`) hoặc có tiền tố bộ. */
  icon: string;

  /** Đường dẫn router. Bỏ trống thì mục chỉ phát sự kiện `itemClick`. */
  route?: string;

  /** Huy hiệu đếm bên phải nhãn, ví dụ số tin chưa đọc. */
  badge?: string | number;

  /** Mờ 40% và không bấm được — theo Figma State=Disabled. */
  disabled?: boolean;
}

/**
 * Một nhóm mục. Figma chia menu làm hai phần, ngăn bằng một đường kẻ:
 *
 *   `main`   phần trên — nghiệp vụ chính, chiếm hết chỗ trống
 *   `footer` phần dưới — tiện ích, luôn nằm sát thẻ tài khoản
 *
 * Dùng `section` chứ không dựa vào thứ tự mảng: nơi dùng khai một danh sách
 * phẳng, component tự tách hai vùng.
 */
export interface AppNavGroup {
  section: 'main' | 'footer';
  items: AppNavItem[];
}

/** Thẻ tài khoản dưới cùng. */
export interface AppNavUser {
  name: string;
  /** Dòng phụ — Figma dùng email, nhưng nơi dùng đặt gì cũng được. */
  subtitle?: string;
  /** Ảnh đại diện. Bỏ trống thì `ol-avatar` tự dựng chữ cái đầu từ `name`. */
  avatarSrc?: string;
}

/**
 * Trọn bộ dữ liệu một menu — đúng thứ nơi dùng nạp từ JSON.
 *
 * ```ts
 * const menuHocSinh: AppNavConfig = {
 *   groups: [
 *     { section: 'main', items: [{ id: 'lop-hoc-so', label: 'Lớp học số', icon: 'calendar-add' }] },
 *     { section: 'footer', items: [{ id: 'ho-tro', label: 'Hướng dẫn & Hỗ trợ', icon: 'question-circle' }] },
 *   ],
 *   user: { name: 'Nguyễn Nhật Linh', subtitle: 'hocsinh.demo@onluyen.vn' },
 * };
 * ```
 */
export interface AppNavConfig {
  groups: AppNavGroup[];
  user?: AppNavUser;
}
