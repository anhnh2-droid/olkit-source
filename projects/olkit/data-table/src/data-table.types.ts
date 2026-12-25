/**
 * Kiểu dùng chung của `ol-data-table`.
 *
 * Khai ĐỦ theo thiết kế ngay từ gói đầu (kể cả phần chọn nhiều, menu dòng,
 * xuất, chế độ xem) để các gói sau chỉ thêm hành vi, không đổi bề mặt kiểu.
 */

/** `server`: dòng truyền vào là MỘT trang; `client`: toàn bộ dữ liệu. */
export type DataTableMode = 'server' | 'client';

/** Bảng / Gọn / Thẻ / Lưới. */
export type DataTableView = 'table' | 'compact' | 'card' | 'grid';

/** Vẻ ngoài của bảng — xem input `appearance`. */
export type DataTableAppearance = 'default' | 'plain';

/** Kiểu hàng tiêu đề; `auto` theo `appearance`. */
export type DataTableHeaderStyle = 'auto' | 'plain' | 'strong';

/** Rộng / Vừa / Gọn — chiều cao hàng 56 / 48 / 40px. */
export type DataTableDensity = 'comfortable' | 'default' | 'compact';

export type DataTableAlign = 'start' | 'center' | 'end';

/** Vai trò của cột khi dòng hiện dạng thẻ. */
export type DataTableCardRole = 'title' | 'subtitle' | 'badge' | 'meta' | 'hide';

export type DataTableSortDirection = 'asc' | 'desc';

export interface DataTableSort {
  key: string;
  direction: DataTableSortDirection;
}

/** Lọc nhiều giá trị theo cột: khoá là `column.key`. */
export type DataTableFilters = Record<string, readonly unknown[]>;

export type DataTableRowKey = string | number;

export interface DataTableColumn<T = any> {
  key: string;
  label: string;
  /** px; bỏ trống = cột co giãn, tối thiểu `minWidth ?? 240`. */
  width?: number;
  minWidth?: number;
  /** Mặc định `'start'`. */
  align?: DataTableAlign;
  /** Không ẩn được — kể cả khi nằm trong `hiddenColumns` hay khi khối hẹp. */
  required?: boolean;
  defaultHidden?: boolean;
  /** Có thì cột được TỰ ẩn khi khối hẹp; số lớn ẩn trước. */
  hidePriority?: number;
  /** Có thì tiêu đề bấm được để sắp xếp. */
  sortKey?: string;
  /** Giá trị thô cho ô mặc định/tìm/lọc/sắp/thẻ; mặc định `row[key]`. */
  value?: (row: T) => unknown;
  /** Client: ô tìm xét cột này; mặc định `true`. */
  searchable?: boolean;
  /** Giá trị khi xuất; mặc định `value()`. */
  exportValue?: (row: T) => string | number | boolean | null | undefined;
  /** Vai trò trong thẻ; mặc định `'meta'`. `'badge'` có `value()` rỗng hoặc "-" thì không lên thẻ. */
  card?: DataTableCardRole;
  headerClass?: string;
  cellClass?: string;
  /**
   * Ghi đè `cellOverflow` của bảng cho cột này: `true` xuống dòng, `false` một
   * dòng cắt "…". Bỏ trống = theo bảng.
   */
  wrap?: boolean;
  /** Cắt "…" sau 1 hoặc 2 dòng. Thắng `wrap`. */
  maxLines?: 1 | 2;
}

export interface DataTableMenuItem {
  id: string;
  label: string;
  icon?: string;
  danger?: boolean;
  /** Vạch ngăn TRƯỚC mục này. */
  divider?: boolean;
  disabled?: boolean;
  /** Hiện làm tooltip + `aria-description` khi `disabled`. */
  disabledReason?: string;
}

export interface DataTableMenuSelectEvent<T = any> {
  item: DataTableMenuItem;
  row: T;
}

export interface DataTableRowClickEvent<T = any> {
  row: T;
  /** Vị trí trong `rows` đang hiện (0-based). */
  index: number;
  event: MouseEvent | KeyboardEvent;
}

export type DataTableExportScope = 'page' | 'selected' | 'all';

export interface DataTableExportEvent<T = any> {
  scope: DataTableExportScope;
  /**
   * Dòng xuất. `'selected'`: chỉ dòng bảng CÓ dữ liệu (đã từng thấy trong
   * `rows` hoặc lấy qua "Chọn tất cả N") — khoá app tự đặt mà chưa từng thấy
   * dòng thì không có.
   */
  rows: T[];
  /**
   * Nhãn các cột người dùng đang bật — KỂ CẢ cột tự ẩn do khối hẹp (file xuất
   * không phụ thuộc bề rộng màn), KHÔNG gồm cột hệ thống (chọn, STT, "⋯").
   */
  headers: string[];
  /** `exportValue` từng ô, cùng thứ tự `headers`. */
  values: (string | number | boolean | null)[][];
}

export interface DataTablePageEvent {
  pageIndex: number;
  pageSize: number;
}

export interface DataTablePrefs {
  hiddenColumns: string[];
  view: DataTableView;
  density: DataTableDensity;
  /** Bề rộng (px) người dùng kéo, theo khoá cột (`columnsResizable`). */
  columnWidths: Record<string, number>;
}

/** Điểm neo menu dòng theo toạ độ cửa sổ (chuột phải). */
export interface DataTableMenuPoint {
  x: number;
  y: number;
}

/** Neo của menu dòng: phần tử (nút "⋯") hoặc một điểm trên cửa sổ. */
export type DataTableMenuAnchor = HTMLElement | DataTableMenuPoint;

/** Vì sao menu dòng xin đóng. */
export type DataTableRowMenuCloseReason = 'escape' | 'outside' | 'tab' | 'scroll' | 'resize';

export interface DataTableRowMenuCloseEvent {
  reason: DataTableRowMenuCloseReason;
  /** `reason === 'tab'`: người dùng nhấn Shift+Tab (lùi). */
  shiftKey: boolean;
}
