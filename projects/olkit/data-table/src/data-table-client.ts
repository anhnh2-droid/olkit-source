import { stripDiacritics } from '@edmicro/olkit/core';

import type {
  DataTableColumn,
  DataTableFilters,
  DataTableSort,
  DataTableSortDirection,
} from './data-table.types';

/**
 * Tìm / lọc / sắp xếp / phân trang phía máy cho `mode="client"` — hàm thuần,
 * không phụ thuộc Angular, test riêng được.
 */

/**
 * Tạo MỘT lần cho cả module: dựng `Intl.Collator` tốn ~vài chục µs, gọi trong
 * hàm so sánh thì sắp 300 dòng là ~2.500 lần dựng. `numeric` để "Lớp 2" đứng
 * trước "Lớp 10"; `sensitivity: 'base'` để hoa/thường và dấu không tách nhóm.
 */
const VI_COLLATOR = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });

/** So sánh chuỗi theo tiếng Việt (cùng bộ so sánh mà `sortRows` dùng). */
export const compareVietnamese = (a: string, b: string): number => VI_COLLATOR.compare(a, b);

/**
 * Chuẩn hoá để tìm không dấu, không phân biệt hoa thường: `stripDiacritics`
 * của `core` (chữ thường, bỏ dấu, `đ → d`), thêm `ð → d` (chữ Eth U+00F0 —
 * `Ð` U+00D0 trông y hệt `Đ` U+0110 và hay lọt vào dữ liệu gõ bằng bảng mã
 * cũ; `stripDiacritics` chưa xử lý), bỏ khoảng trắng đầu/cuối, gộp khoảng trắng.
 */
export function normalizeSearchText(text: string): string {
  return stripDiacritics(text).replace(/ð/g, 'd').trim().replace(/\s+/g, ' ');
}

/** Giá trị thô của ô: `column.value(row)` nếu có, không thì `row[column.key]`. */
export function columnValue<T>(row: T, column: DataTableColumn<T>): unknown {
  if (column.value) return column.value(row);
  return (row as Record<string, unknown> | null | undefined)?.[column.key];
}

/** Giá trị → chữ để tìm. Mảng nối bằng khoảng trắng; object khác bỏ qua (không tìm trong `[object Object]`). */
function searchableText(value: unknown): string {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map(searchableText).join(' ');
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? '' : value.toLocaleDateString('vi-VN');
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (typeof value === 'bigint') return value.toString();
  return '';
}

/**
 * Ngăn cách chữ của hai cột trong chuỗi tìm của dòng: `normalizeSearchText`
 * đổi mọi khoảng trắng (kể cả xuống dòng) của từ khoá thành dấu cách, nên từ
 * khoá không bao giờ chứa `\n` — không khớp "nối" qua hai cột.
 */
const COLUMN_SEPARATOR = '\n';

/**
 * Chuỗi đã chuẩn hoá của MỌI cột tìm được (`searchable !== false`) của dòng.
 * `cache` (khoá theo object dòng) giữ kết quả giữa các lần gõ từ khoá — nơi
 * gọi phải bỏ cache khi `columns` (hoặc dữ liệu của dòng) đổi.
 */
export function rowSearchText<T>(
  row: T,
  columns: readonly DataTableColumn<T>[],
  cache?: WeakMap<object, string>,
): string {
  const cacheable = cache != null && typeof row === 'object' && row !== null;
  if (cacheable) {
    const hit = cache.get(row as object);
    if (hit !== undefined) return hit;
  }
  const text = columns
    .filter((column) => column.searchable !== false)
    .map((column) => normalizeSearchText(searchableText(columnValue(row, column))))
    .join(COLUMN_SEPARATOR);
  if (cacheable) cache.set(row as object, text);
  return text;
}

/**
 * Dòng có chứa `query` ở MỘT cột tìm được (`searchable !== false`) không.
 * So sau khi chuẩn hoá cả hai phía (`normalizeSearchText`) — "nguyen" khớp
 * "Nguyễn", "duong" khớp "Đường". `query` rỗng/toàn khoảng trắng → luôn khớp.
 */
export function matchesRowSearch<T>(
  row: T,
  columns: readonly DataTableColumn<T>[],
  query: string,
  cache?: WeakMap<object, string>,
): boolean {
  const needle = normalizeSearchText(query ?? '');
  if (!needle) return true;
  return rowSearchText(row, columns, cache).includes(needle);
}

/**
 * Danh tính của một giá trị lọc — hai giá trị cùng danh tính là "bằng nhau":
 * - chuỗi / số / boolean so theo `String()` (bộ lọc khôi phục từ URL là "10",
 *   "true" trong khi dữ liệu là 10, `true`);
 * - `Date` so `getTime()` (hai object khác nhau cùng thời điểm là một);
 *   `Date` hỏng coi như rỗng (`null`);
 * - còn lại so theo tham chiếu (`Object.is`).
 */
function filterIdentity(value: unknown): unknown {
  if (value instanceof Date) {
    const time = value.getTime();
    return Number.isNaN(time) ? null : `d:${time}`;
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return `p:${String(value)}`;
  }
  return value;
}

/** Hai giá trị lọc có bằng nhau không (theo `filterIdentity`). */
function sameFilterValue(a: unknown, b: unknown): boolean {
  return Object.is(filterIdentity(a), filterIdentity(b));
}

/**
 * Dòng thoả MỌI bộ lọc: với mỗi `key` có mảng KHÔNG rỗng, giá trị của cột
 * (`value()` / `row[key]`) phải nằm trong mảng; giá trị là mảng thì khớp khi
 * có ít nhất một phần tử chung. `key` không ứng với cột nào thì đọc
 * `row[key]`. Mảng rỗng = không lọc cột đó.
 */
export function matchesFilters<T>(
  row: T,
  columns: readonly DataTableColumn<T>[],
  filters: DataTableFilters | null | undefined,
): boolean {
  if (!filters) return true;
  for (const key of Object.keys(filters)) {
    const wanted = filters[key];
    if (!wanted || wanted.length === 0) continue;
    const column = columns.find((c) => c.key === key);
    const value = column
      ? columnValue(row, column)
      : (row as Record<string, unknown> | null | undefined)?.[key];
    const values = Array.isArray(value) ? value : [value];
    if (!values.some((v) => wanted.some((w) => sameFilterValue(v, w)))) return false;
  }
  return true;
}

/** Ô trống: luôn xếp CUỐI bất kể chiều (người dùng tìm dữ liệu, không tìm ô trống). */
function isBlankSortValue(value: unknown): boolean {
  return (
    value == null ||
    value === '' ||
    (typeof value === 'number' && Number.isNaN(value)) ||
    (value instanceof Date && Number.isNaN(value.getTime()))
  );
}

/** So sánh hai giá trị KHÔNG trống theo chiều tăng. */
function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return VI_COLLATOR.compare(searchableText(a), searchableText(b));
}

/**
 * Sắp xếp theo giá trị của `column` — trả MẢNG MỚI, không đổi `rows`.
 * Chuỗi theo `Intl.Collator('vi', { numeric: true, sensitivity: 'base' })`,
 * số so số, `Date` so `getTime()`, boolean `false < true`. Ô trống (`null`,
 * `undefined`, `''`, `NaN`, ngày hỏng) luôn xuống cuối cả hai chiều. Ổn định:
 * hai dòng bằng nhau giữ thứ tự gốc ở CẢ hai chiều (đảo dấu kết quả so sánh,
 * không đảo mảng).
 */
export function sortRows<T>(
  rows: readonly T[],
  column: DataTableColumn<T>,
  direction: DataTableSortDirection,
): T[] {
  const sign = direction === 'desc' ? -1 : 1;
  const decorated = rows.map((row, index) => ({ row, index, value: columnValue(row, column) }));
  decorated.sort((x, y) => {
    const xBlank = isBlankSortValue(x.value);
    const yBlank = isBlankSortValue(y.value);
    if (xBlank || yBlank) {
      if (xBlank && yBlank) return x.index - y.index;
      return xBlank ? 1 : -1;
    }
    return compareValues(x.value, y.value) * sign || x.index - y.index;
  });
  return decorated.map((d) => d.row);
}

/** Số trang (≥ 1) của `total` dòng với cỡ trang `pageSize`. */
export function pageCountOf(total: number, pageSize: number): number {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  return Math.max(1, Math.ceil(Math.max(0, total) / size));
}

/**
 * Cắt trang `pageIndex` (1-based). `pageIndex` < 1 coi là 1; vượt số trang
 * thì rỗng (nơi gọi tự kẹp trước nếu muốn trang cuối). `pageSize` ≤ 0 coi là 1.
 */
export function paginate<T>(rows: readonly T[], pageIndex: number, pageSize: number): T[] {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const page = Math.max(1, Math.floor(pageIndex) || 1);
  const start = (page - 1) * size;
  return rows.slice(start, start + size);
}

/** Cột dùng để sắp theo `sort.key`: cột có `sortKey` bằng khoá đó. */
export function findSortColumn<T>(
  columns: readonly DataTableColumn<T>[],
  sort: DataTableSort | null | undefined,
): DataTableColumn<T> | null {
  if (!sort) return null;
  return columns.find((c) => c.sortKey === sort.key) ?? null;
}

/** Dòng khớp từ khoá VÀ mọi bộ lọc, giữ thứ tự gốc. */
export function filterRows<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn<T>[],
  search: string,
  filters: DataTableFilters | null | undefined,
  cache?: WeakMap<object, string>,
): T[] {
  return rows.filter(
    (row) => matchesRowSearch(row, columns, search, cache) && matchesFilters(row, columns, filters),
  );
}

/** Sắp theo `sort` (không có cột ứng với `sort.key` → giữ nguyên thứ tự). */
export function sortBy<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn<T>[],
  sort: DataTableSort | null | undefined,
): T[] {
  const column = findSortColumn(columns, sort);
  return column && sort ? sortRows(rows, column, sort.direction) : [...rows];
}

/**
 * Các giá trị KHÁC NHAU của cột trên `rows` (mảng thì trải ra), bỏ ô trống,
 * đã sắp theo `sortRows` — để app dựng nhanh danh sách ô chọn của bộ lọc.
 */
export function distinctColumnValues<T>(rows: readonly T[], column: DataTableColumn<T>): unknown[] {
  const seen = new Set<unknown>();
  const result: unknown[] = [];
  for (const row of rows) {
    const value = columnValue(row, column);
    for (const v of Array.isArray(value) ? value : [value]) {
      if (isBlankSortValue(v)) continue;
      // Cùng quy ước với `matchesFilters`: 10 và "10" là một, hai `Date`
      // cùng thời điểm là một — không thì người dùng thấy hai ô giống hệt.
      const id = filterIdentity(v);
      if (seen.has(id)) continue;
      seen.add(id);
      result.push(v);
    }
  }
  return result
    .map((v, index) => ({ v, index }))
    .sort((x, y) => compareValues(x.v, y.v) || x.index - y.index)
    .map((d) => d.v);
}
