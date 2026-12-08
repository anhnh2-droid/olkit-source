export interface MultipleShape {
  multiple: boolean;
  multipleToggle: boolean;
}

const isEmpty = (v: unknown): boolean => v === null || v === undefined || v === '';

/**
 * Đưa giá trị playground của `ol-select` / `ol-cascade-select` về đúng dạng
 * mà component đang chờ, mỗi khi control `multiple` hay `multipleToggle` đổi.
 * Playground bind `[(value)]` (không qua form) nên component không tự bọc giá
 * trị trần như `writeValue` làm — phải đưa đúng dạng từ ngoài.
 *
 * - Có `multipleToggle`: LUÔN là mảng, cùng luật `writeValue` của component —
 *   giá trị trần `v` → `[v]`, trống → `[]`. Đa chọn giữ nguyên mảng; đơn chọn
 *   cắt còn phần tử ĐẦU (`['toan', 'li']` → `['toan']`), KHÔNG lọc mục rỗng:
 *   `[null]` là đã chọn "Tất cả", không phải chưa chọn.
 * - Không có công tắc: `multiple` bật thì `v` → `[v]` (trống → `[]`); tắt thì
 *   giữ mục đầu (trống → `null`).
 *
 * Gọi lại trên giá trị đã đúng dạng thì giữ nguyên, nên không thể bọc lồng
 * thành `[[v]]`.
 */
export function reshapeForMultiple(value: unknown, shape: MultipleShape): unknown {
  if (!shape.multiple && !shape.multipleToggle) {
    return Array.isArray(value) ? (value[0] ?? null) : value;
  }
  const arr = Array.isArray(value) ? value : isEmpty(value) ? [] : [value];
  return shape.multiple ? arr : arr.slice(0, 1);
}
