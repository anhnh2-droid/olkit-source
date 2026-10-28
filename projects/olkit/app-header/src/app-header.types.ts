/**
 * Kiểu dữ liệu cho `ol-app-header` — thanh trên của trang trong app (đi cặp
 * `ol-app-nav`). Khác `ol-navbar`: đó là navbar trang WEB (logo + liên kết).
 */

/**
 * Kiểu nhìn:
 *   `plain`     trong suốt, không viền — đặt trên nền trang (có hoạ tiết)
 *   `solid`     nền trắng + viền dưới — trang nền trơn, admin
 *   `floating`  thẻ trắng bo góc + bóng nhẹ — dashboard kiểu thẻ
 */
export type AppHeaderVariant = 'plain' | 'solid' | 'floating';

/** Chiều cao: `base` 64px · `sm` 56px. */
export type AppHeaderSize = 'base' | 'sm';

/** Một mục đường dẫn (breadcrumb). Không có `link` = không bấm được (mục cuối). */
export interface AppHeaderCrumb {
  label: string;
  link?: string;
}

/** Mốc ô tìm hiện đầy đủ giữa hàng; dưới mốc là nút kính lúp mở ô. */
export type AppHeaderSearchCollapseAt = 'lg' | 'xl';
