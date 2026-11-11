/**
 * Chia bề ngang bảng kanban màn Kiểm tra, đánh giá thành cột — hàm thuần.
 *
 * Figma vẽ cột 304px ở khung 1440px (menu thu gọn). Màn khác bề ngang thì số
 * cột đổi theo chỗ trống, cột giãn ra cho kín hàng: 1920px (menu mở) vùng
 * nội dung ~1586px → 5 cột ~301px thay vì 4 cột 304px chừa trống ~280px.
 */

/** Khe giữa hai cột (Figma `gap` 20px). */
export const BOARD_GAP = 20;

/** Cột hẹp nhất còn đọc được thẻ — dưới mức này thì bớt một cột. */
export const MIN_COLUMN_WIDTH = 288;

/** Chưa đo được bề ngang (lúc dựng, môi trường test) → số cột của Figma. */
export const DEFAULT_COLUMNS = 4;

/** Số cột vừa `width` px, ít nhất 1. */
export function columnsThatFit(width: number): number {
  if (width <= 0) return DEFAULT_COLUMNS;
  return Math.max(1, Math.floor((width + BOARD_GAP) / (MIN_COLUMN_WIDTH + BOARD_GAP)));
}

/** Bề ngang mỗi cột để `count` cột vừa khít `width` px; `null` khi chưa đo được. */
export function columnWidth(width: number, count: number): number | null {
  if (width <= 0) return null;
  return Math.floor((width - BOARD_GAP * (count - 1)) / count);
}

/** Kích thước + vị trí con trượt của thanh cuộn ngang tự vẽ, theo phần trăm rãnh. */
export interface ThumbMetrics {
  /** Bề ngang con trượt, % rãnh. 100 = không cần cuộn. */
  size: number;
  /** Mép trái con trượt, % rãnh. */
  offset: number;
}

/** Con trượt nhỏ nhất (% rãnh) — dải rất dài vẫn còn chỗ để bấm kéo. */
const MIN_THUMB = 8;

export function thumbMetrics(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
): ThumbMetrics {
  if (scrollWidth <= clientWidth || clientWidth <= 0) return { size: 100, offset: 0 };
  const size = Math.max(MIN_THUMB, (clientWidth / scrollWidth) * 100);
  const maxLeft = scrollWidth - clientWidth;
  const ratio = Math.min(1, Math.max(0, scrollLeft / maxLeft));
  return { size, offset: ratio * (100 - size) };
}

/**
 * Đổi vị trí con trượt (mép trái, % rãnh) ra `scrollLeft` của dải — dùng khi
 * kéo con trượt hoặc bấm vào rãnh.
 */
export function scrollLeftForThumb(
  offset: number,
  size: number,
  scrollWidth: number,
  clientWidth: number,
): number {
  const free = 100 - size;
  if (free <= 0) return 0;
  const ratio = Math.min(1, Math.max(0, offset / free));
  return Math.round(ratio * (scrollWidth - clientWidth));
}
