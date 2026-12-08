import type { UserRole } from './user-role';

/**
 * Header theo từng màn — khai ở route: `data: { header: HeaderConfig }`.
 * Route con ghi đè route cha (`MainLayout` gộp từ ngoài vào trong).
 *
 *   full    header chung (mặc định)
 *   custom  giữ KHUNG header (dính đỉnh, nền, cao 64px), màn thay TOÀN BỘ ruột
 *           bằng `<ng-template appHeaderContent>` — ví dụ thanh làm bài
 *   none    không vẽ header — màn tự lo hết
 */
export type HeaderVariant = 'full' | 'custom' | 'none';

export interface HeaderConfig {
  variant?: HeaderVariant;
  /**
   * Khung TOÀN MÀN HÌNH: ẩn menu trái + navbar đáy, màn tự vẽ header/footer.
   * Chỉ dùng kèm `variant: 'none'`.
   *
   *   exam    màn làm bài + xem kết quả (header navy, footer số câu)
   *   player  màn học bài giảng (thanh Thoát + mục lục bên phải)
   *
   * Hai giá trị cho ra khung GIỐNG HỆT nhau — khác nhau ở ý định, và khung
   * đọc được ý định đó khi hai loại màn cần lệch nhau (ví dụ màn thi hỏi
   * trước khi rời trang, màn học thì không). Gộp thành một cờ `fullscreen`
   * thì ngày đó phải đi sửa lại mọi route.
   */
  chrome?: 'exam' | 'player';
  /** Ô truy cập theo ID (`full`). Mặc định TẮT — chỉ trang chủ bật (2026-10-07). */
  search?: boolean;
  /**
   * Chip chuỗi ngày (ngọn lửa vàng). Mặc định theo vai (`HEADER_STREAK_ROLES`);
   * `false` = ẩn ở màn này — ví dụ khu Kiểm tra, đánh giá, nơi chỗ đó dành cho
   * nút "Trợ lý AI" của màn (người dùng 2026-10-14).
   */
  streak?: boolean;
  /** Dính đỉnh cả desktop. `custom` mặc định bật (luôn thấy đồng hồ). */
  sticky?: boolean;
  /** Nút ← : đường dẫn cố định, hoặc `'history'` = trang trước. */
  back?: string;
  backLabel?: string;
  /**
   * Ẩn dòng breadcrumb trên header — dùng khi breadcrumb chỉ còn "Trang chủ"
   * thì vô nghĩa (vd: trang Hồ sơ). Tiêu đề trang (từ `data.title`) vẫn hiện.
   */
  hideBreadcrumbs?: boolean;
  /**
   * Ẩn CẢ khối tiêu đề trên header (dòng vai phía trên + tiêu đề) — dùng khi
   * trang không muốn tiêu đề nào ở đầu trang (vd: trang Hồ sơ — breadcrumb +
   * h1 của trang đã bỏ, tiêu đề shell còn lại cũng bỏ theo lệnh user
   * 2026-11-30). `data.title` vẫn giữ nguyên (còn dùng làm mục đường dẫn);
   * chỉ ẩn hiển thị.
   */
  hideTitle?: boolean;
}

/** Nút ← do màn khai lúc chạy (đích phụ thuộc trạng thái) — `HeaderSlotStore.setBack`. */
export interface HeaderBack {
  label: string;
  onBack: () => void;
}

/** Một mục đường dẫn trên header. Không có `link` = không bấm được. */
export interface HeaderCrumb {
  label: string;
  link?: string;
}

/** Vai có chip chuỗi ngày học ở header (người dùng 2026-10-07: chỉ học sinh). */
export const HEADER_STREAK_ROLES: readonly UserRole[] = ['student'];
