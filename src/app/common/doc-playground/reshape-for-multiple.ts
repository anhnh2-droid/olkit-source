/**
 * Đổi dạng giá trị của playground khi control `multiple` đổi — cùng luật với
 * công tắc `multipleToggle` của `ol-select` / `ol-cascade-select`: bật thì
 * `v` → `[v]` (trống → `[]`), tắt thì giữ mục đầu (trống → `null`).
 *
 * Gọi lại trên giá trị đã đúng dạng thì giữ nguyên, nên không thể bọc lồng
 * thành `[[v]]`.
 */
export function reshapeForMultiple(value: unknown, multiple: boolean): unknown {
  if (multiple) {
    if (Array.isArray(value)) return value;
    return value === null || value === undefined || value === '' ? [] : [value];
  }
  return Array.isArray(value) ? (value[0] ?? null) : value;
}
