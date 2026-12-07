import type { DataTableColumn } from './data-table.types';

export type DataTableExportCell = string | number | boolean | null;

/**
 * Chuẩn hoá một ô khi xuất: nguyên thuỷ giữ nguyên kiểu (số vẫn là số để
 * bảng tính cộng được), `undefined`/`null` → `null`, `Date` hợp lệ → chuỗi
 * ISO (`String(date)` ra "Tue Dec 08 2026 …" theo máy, bảng tính không hiểu),
 * `Date` hỏng → `null`, object khác → `String()`.
 */
export function normalizeExportValue(value: unknown): DataTableExportCell {
  if (value === undefined || value === null) return null;
  switch (typeof value) {
    case 'string':
    case 'number':
    case 'boolean':
      return value;
    case 'bigint':
      return value.toString();
  }
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  return String(value);
}

/** Giá trị xuất của một ô: `exportValue` → `value` → `row[key]`. */
export function exportCellValue<T>(row: T, column: DataTableColumn<T>): DataTableExportCell {
  if (column.exportValue) return normalizeExportValue(column.exportValue(row));
  if (column.value) return normalizeExportValue(column.value(row));
  return normalizeExportValue((row as Record<string, unknown> | null)?.[column.key]);
}

/** Tiêu đề + ma trận giá trị, cùng thứ tự `columns`. */
export function buildExportTable<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn<T>[],
): { headers: string[]; values: DataTableExportCell[][] } {
  return {
    headers: columns.map((c) => c.label),
    values: rows.map((row) => columns.map((c) => exportCellValue(row, c))),
  };
}
