import type { DataTableColumn } from './data-table.types';

/** Bề rộng tối thiểu của cột co giãn (không khai `width`). */
export const DATA_TABLE_FLEX_MIN = 240;
/** Bề rộng các cột hệ thống: STT, ô chọn, nút menu dòng. */
export const DATA_TABLE_INDEX_WIDTH = 52;
export const DATA_TABLE_SELECT_WIDTH = 44;
export const DATA_TABLE_MENU_WIDTH = 52;
/** Trần giãn cột cố định khi thừa chỗ — quá 1,4 lần bảng trông lỏng lẻo. */
export const DATA_TABLE_MAX_SCALE = 1.4;

export interface DataTableColumnLayout<T> {
  /** Cột được vẽ, đúng thứ tự khai báo. */
  visible: DataTableColumn<T>[];
  /** Cột bị TỰ ẩn vì khối hẹp (không gồm cột người dùng tắt). */
  autoHidden: DataTableColumn<T>[];
  /** Bề rộng đã giãn của từng cột đang hiện; `null` = cột co giãn. */
  widths: Record<string, number | null>;
  /** Hệ số giãn cột cố định, trong [1, 1.4]. */
  scale: number;
  /** `min-width` của `<table>`: cột hệ thống + mọi cột đang hiện. */
  minWidth: number;
}

/** Bề rộng tối thiểu một cột chiếm khi tính có vừa khối hay không. */
function baseWidthOf<T>(column: DataTableColumn<T>): number {
  return column.width ?? column.minWidth ?? DATA_TABLE_FLEX_MIN;
}

/**
 * Cột người dùng muốn thấy: `hiddenColumns` null = theo `defaultHidden`.
 * Cột `required` luôn hiện, kể cả khi có tên trong danh sách ẩn.
 */
export function resolveUserColumns<T>(
  columns: readonly DataTableColumn<T>[],
  hiddenColumns: readonly string[] | null,
): DataTableColumn<T>[] {
  const hidden = new Set(hiddenColumns ?? columns.filter((c) => c.defaultHidden).map((c) => c.key));
  return columns.filter((c) => c.required || !hidden.has(c.key));
}

/**
 * Bề rộng + tự ẩn cột — port `ListTemplate.tsx` (ds-admin) dòng 130–160.
 *
 * 1. Khối hẹp hơn tổng bề rộng: lần lượt bỏ cột có `hidePriority` LỚN nhất
 *    (không bao giờ bỏ cột `required` hoặc cột không khai `hidePriority`).
 *    Hết cột bỏ được thì dừng — khung bảng cuộn ngang, trang không tràn.
 * 2. Còn thừa chỗ: giãn cột cố định tối đa 1,4 lần, vẫn chừa
 *    `max(minWidth, 1,5 × 240px)` cho mỗi cột co giãn để cột tên không bị bóp.
 *    Bất biến: bản chưa giãn vừa khối thì bản đã giãn cũng vừa khối
 *    (`minWidth <= containerWidth`).
 *
 * `containerWidth <= 0` nghĩa là chưa đo được (SSR, jsdom, chưa gắn vào DOM):
 * không ẩn gì, không giãn.
 */
export function computeColumnLayout<T>(
  columns: readonly DataTableColumn<T>[],
  containerWidth: number,
  fixedExtra = 0,
): DataTableColumnLayout<T> {
  const widthOf = (cols: readonly DataTableColumn<T>[]) =>
    cols.reduce((sum, c) => sum + baseWidthOf(c), fixedExtra);

  let visible = [...columns];
  const measured = Number.isFinite(containerWidth) && containerWidth > 0;

  while (measured && widthOf(visible) > containerWidth) {
    let next: DataTableColumn<T> | null = null;
    for (const c of visible) {
      if (c.required || c.hidePriority == null) continue;
      if (next === null || c.hidePriority > (next.hidePriority ?? 0)) next = c;
    }
    if (!next) break;
    const drop = next;
    visible = visible.filter((c) => c !== drop);
  }

  const fixedSum = visible.reduce((sum, c) => sum + (c.width ?? 0), 0);
  // Mỗi cột co giãn chừa ít nhất 1,5 × 240px — hoặc `minWidth` riêng nếu lớn
  // hơn. Chừa thiếu `minWidth` thì khối 760 (cột co giãn min 400 + ba cột 100)
  // giãn ra `min-width` 799 > 760: bảng tràn dù trước khi giãn đã vừa.
  const flexReserve = visible
    .filter((c) => c.width == null)
    .reduce(
      (sum, c) => sum + Math.max(c.minWidth ?? DATA_TABLE_FLEX_MIN, DATA_TABLE_FLEX_MIN * 1.5),
      0,
    );
  const scale =
    measured && fixedSum > 0
      ? Math.min(
          DATA_TABLE_MAX_SCALE,
          Math.max(1, (containerWidth - fixedExtra - flexReserve) / fixedSum),
        )
      : 1;

  // Làm tròn XUỐNG khi giãn: làm tròn thường cộng dồn phần lẻ — ba cột 100 ở
  // khối 401 ra 134 × 3 = 402 > 401. Với floor và phần chừa ≥ minWidth của cột
  // co giãn: tổng ≤ hệ thống + chừa + fixedSum × scale ≤ containerWidth.
  const widths: Record<string, number | null> = {};
  let minWidth = fixedExtra;
  for (const c of visible) {
    const w = c.width == null ? null : scale === 1 ? c.width : Math.floor(c.width * scale);
    widths[c.key] = w;
    minWidth += w ?? c.minWidth ?? DATA_TABLE_FLEX_MIN;
  }

  const kept = new Set(visible);
  return {
    visible,
    autoHidden: columns.filter((c) => !kept.has(c)),
    widths,
    scale,
    minWidth,
  };
}
