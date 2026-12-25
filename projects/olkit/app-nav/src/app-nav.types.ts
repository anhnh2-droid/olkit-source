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

  /**
   * Nhãn phụ nhỏ cạnh tên, viền trắng — ví dụ `beta`. Khác `badge` (đếm số,
   * nền đỏ): đây là chú thích tính chất của mục.
   */
  extraText?: string;

  /**
   * Menu con — tối đa 3 cấp (mục → con → cháu). Mục có con là NÚT mở/đóng,
   * không điều hướng; `route` của nó (nếu có) chỉ dùng để nhận diện nhánh.
   * Nhánh chứa trang đang mở tự mở ra khi vào trang.
   */
  children?: AppNavItem[];

  /**
   * Đường dẫn khác cũng tính là "đang ở mục này" — ví dụ trang chi tiết
   * `/manage-exam/detail` thuộc mục "Quản lý kỳ thi" (`/manage-exam/list-exam`).
   * So khớp đúng hoặc theo tiền tố `<route>/`.
   */
  activeRoutes?: string[];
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
  /**
   * Tiêu đề nhóm, in hoa nhỏ phía trên các mục — ví dụ "QUẢN LÝ TRƯỜNG HỌC".
   * Ẩn khi menu thu gọn. Bỏ trống thì nhóm không có tiêu đề (như bản cũ).
   */
  label?: string;
  items: AppNavItem[];
}

/**
 * Một mục trong menu tài khoản — mở ra khi bấm thẻ tài khoản (popup trên
 * desktop, khay menu trên mobile).
 *
 * Component chỉ PHÁT `userAction` kèm mục được bấm; đăng xuất thật, mở hộp
 * đổi mật khẩu… là việc của nơi dùng. Có `route` thì router điều hướng luôn.
 */
export interface AppNavUserAction {
  /** Khoá để nơi dùng phân nhánh: `profile`, `change-password`, `logout`… */
  id: string;
  label: string;
  /** Tên icon theo `OlIconService`. */
  icon: string;
  /** Đường dẫn router. Bỏ trống thì chỉ phát `userAction`. */
  route?: string;
  /** Tô đỏ — dùng cho hành động phá vỡ phiên như Đăng xuất. */
  danger?: boolean;
  /** Kẻ một đường ngăn phía trên mục này. */
  dividerBefore?: boolean;
}

/** Thẻ tài khoản dưới cùng. */
export interface AppNavUser {
  name: string;
  /** Dòng phụ — Figma dùng email, nhưng nơi dùng đặt gì cũng được. */
  subtitle?: string;
  /** Ảnh đại diện. Bỏ trống thì `ol-avatar` tự dựng chữ cái đầu từ `name`. */
  avatarSrc?: string;
  /**
   * Menu tài khoản. Bỏ trống thì dùng `APP_NAV_DEFAULT_USER_ACTIONS`
   * (Trang cá nhân · Đổi mật khẩu · Đăng xuất). Truyền `[]` để tắt menu —
   * bấm thẻ khi đó chỉ phát `userClick` như bản cũ.
   */
  actions?: AppNavUserAction[];
}

/**
 * Menu tài khoản mặc định — ba việc mọi tài khoản đều cần.
 *
 * Không có `route`: đường dẫn trang cá nhân, cách đổi mật khẩu (trang riêng
 * hay hộp thoại) khác nhau giữa các sản phẩm. Nơi dùng bắt `userAction` theo
 * `id`, hoặc tự khai `user.actions` có `route`.
 */
export const APP_NAV_DEFAULT_USER_ACTIONS: readonly AppNavUserAction[] = [
  { id: 'profile', label: 'Trang cá nhân', icon: 'solar:user-circle-linear' },
  { id: 'change-password', label: 'Đổi mật khẩu', icon: 'solar:lock-password-linear' },
  {
    id: 'logout',
    label: 'Đăng xuất',
    icon: 'solar:logout-linear',
    danger: true,
    dividerBefore: true,
  },
];

/**
 * Bố cục theo bề ngang màn hình.
 *
 *   `desktop` menu dọc, mọi bề ngang (mặc định — giữ hành vi các bản trước)
 *   `auto`    từ `md` (768px) là menu dọc; dưới `md` là thanh đáy + khay menu
 *   `mobile`  luôn thanh đáy + khay menu (xem trước trên trang docs)
 */
export type AppNavLayout = 'desktop' | 'auto' | 'mobile';

/**
 * Chỗ một mục được vẽ — template tuỳ biến đọc để vẽ khác nhau:
 *
 *   `rail`  menu dọc nền navy (chữ trắng)
 *   `sheet` một dòng trong khay menu mobile (nền sáng)
 *   `bar`   một ô trên thanh đáy mobile (icon + nhãn ngắn)
 */
export type AppNavItemVariant = 'rail' | 'sheet' | 'bar';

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
  /**
   * Thanh đáy mobile: `id` các mục theo ĐÚNG thứ tự muốn hiện — sắp mobile
   * độc lập với menu desktop (`groups` giữ nguyên thứ tự desktop).
   *
   * - Lấy được mục ở mọi cấp và mọi nhóm (kể cả `footer`, kể cả con của một
   *   mục cha), miễn có `route` và không có con — ô thanh đáy là một cú chạm.
   * - Mục gốc đã lên thanh đáy không lặp lại trong khay; mục con vẫn ở trong
   *   menu con của cha nó.
   * - Khai thì `mobilePrimaryCount` bị bỏ qua — số ô là độ dài danh sách. Nên
   *   ≤ 4 (màn 375px: 4 ô + nút Menu).
   * - Không khai: `mobilePrimaryCount` mục đầu nhóm `main` như trước.
   *
   * ```ts
   * mobileBar: ['home', 'assignments', 'live-classes', 'self-study-practice'],
   * ```
   */
  mobileBar?: readonly string[];
}

/** Cỡ menu dọc, xem `size` của `ol-app-nav`. */
export type AppNavSize = 'sm' | 'base' | 'lg';
