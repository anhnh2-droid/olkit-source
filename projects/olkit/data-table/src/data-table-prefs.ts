import { DATA_TABLE_RESIZE_MAX, DATA_TABLE_RESIZE_MIN } from './data-table-layout';
import type { DataTableDensity, DataTablePrefs, DataTableView } from './data-table.types';

/**
 * Tuỳ chọn hiển thị người dùng chọn (cột ẩn, chế độ xem, mật độ, bề rộng cột) lưu ở
 * `localStorage['ol-data-table:' + storageKey]`. Hàm thuần, nhận `Storage`
 * truyền vào để test không đụng `localStorage` thật.
 *
 * Mọi lỗi (không có `localStorage` khi SSR, trình duyệt chặn bộ nhớ, đầy
 * quota, JSON hỏng) đều nuốt im lặng: tuỳ chọn hiển thị không đáng làm vỡ
 * trang.
 */

export const DATA_TABLE_PREFS_PREFIX = 'ol-data-table:';

export const DATA_TABLE_VIEWS: readonly DataTableView[] = ['table', 'compact', 'card', 'grid'];
export const DATA_TABLE_DENSITIES: readonly DataTableDensity[] = [
  'comfortable',
  'default',
  'compact',
];

/** Phần đã lưu: thiếu khoá nào thì bảng giữ giá trị hiện có của khoá đó. */
export type DataTableStoredPrefs = Partial<DataTablePrefs>;

export interface DataTablePrefsContext {
  /** View đã lưu không thuộc đây → `'table'`. */
  allowedViews: readonly DataTableView[];
}

/** `localStorage` nếu dùng được, không thì `null` (SSR, bị chặn, truy cập ném lỗi). */
export function resolvePrefsStorage(): Storage | null {
  try {
    const storage = (globalThis as { localStorage?: Storage }).localStorage;
    return storage && typeof storage.getItem === 'function' ? storage : null;
  } catch {
    // Safari chế độ riêng tư cũ / iframe bị chặn cookie: đọc thuộc tính đã ném.
    return null;
  }
}

/**
 * Giữ lại phần hợp lệ của dữ liệu đọc ra. Phần sai kiểu thì bỏ (bảng giữ giá
 * trị hiện có); view hợp lệ nhưng không thuộc `allowedViews` thì về
 * `'table'` (app vừa tắt chế độ đó).
 *
 * KHÔNG lọc `hiddenColumns` theo cột đang khai: app hay nạp `columns` muộn
 * (rỗng lúc khởi tạo, có cột sau khi gọi API cấu hình) — lọc lúc đó xoá
 * trắng cột người dùng đã ẩn. Khoá cột lạ vô hại: `resolveUserColumns` chỉ
 * xét cột có thật.
 */
export function sanitizePrefs(raw: unknown, context: DataTablePrefsContext): DataTableStoredPrefs {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>;
  const prefs: DataTableStoredPrefs = {};

  if (Array.isArray(source['hiddenColumns'])) {
    const kept = new Set<string>();
    for (const key of source['hiddenColumns']) {
      if (typeof key === 'string') kept.add(key);
    }
    prefs.hiddenColumns = [...kept];
  }

  const view = source['view'];
  if (typeof view === 'string' && (DATA_TABLE_VIEWS as readonly string[]).includes(view)) {
    prefs.view = context.allowedViews.includes(view as DataTableView)
      ? (view as DataTableView)
      : 'table';
  }

  const density = source['density'];
  if (
    typeof density === 'string' &&
    (DATA_TABLE_DENSITIES as readonly string[]).includes(density)
  ) {
    prefs.density = density as DataTableDensity;
  }

  const widths = source['columnWidths'];
  if (widths && typeof widths === 'object' && !Array.isArray(widths)) {
    const kept = Object.entries(widths).filter(
      ([, w]) => typeof w === 'number' && w >= DATA_TABLE_RESIZE_MIN && w <= DATA_TABLE_RESIZE_MAX,
    );
    if (kept.length) prefs.columnWidths = Object.fromEntries(kept) as Record<string, number>;
  }

  return prefs;
}

/** Đọc + làm sạch. Không có gì / JSON hỏng / không đọc được → `null`. */
export function readPrefs(
  storage: Storage | null,
  storageKey: string,
  context: DataTablePrefsContext,
): DataTableStoredPrefs | null {
  if (!storage || !storageKey) return null;
  try {
    const text = storage.getItem(DATA_TABLE_PREFS_PREFIX + storageKey);
    if (text == null) return null;
    return sanitizePrefs(JSON.parse(text), context);
  } catch {
    return null;
  }
}

/** Ghi tuỳ chọn; trả `false` khi không ghi được (không có bộ nhớ, đầy quota). */
export function writePrefs(
  storage: Storage | null,
  storageKey: string,
  prefs: DataTableStoredPrefs,
): boolean {
  if (!storage || !storageKey) return false;
  try {
    storage.setItem(DATA_TABLE_PREFS_PREFIX + storageKey, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

/** Xoá tuỳ chọn đã lưu (nút "Khôi phục"). */
export function clearPrefs(storage: Storage | null, storageKey: string): void {
  if (!storage || !storageKey) return;
  try {
    storage.removeItem(DATA_TABLE_PREFS_PREFIX + storageKey);
  } catch {
    // Bộ nhớ bị chặn giữa chừng: không có gì để xoá.
  }
}
