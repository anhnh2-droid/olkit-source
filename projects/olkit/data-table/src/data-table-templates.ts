import { Directive, TemplateRef, inject, input } from '@angular/core';
import type { ButtonSize } from '@edmicro/olkit/button';
import type { DataTableColumn, DataTableRowKey } from './data-table.types';

/**
 * Template tuỳ biến đặt trong nội dung `ol-data-table`, bảng gom bằng
 * `contentChildren`. Mỗi directive giữ `TemplateRef` của chính nó.
 *
 * Ngữ cảnh khai `any` cho dòng: Angular không suy được `T` của bảng cha từ
 * một `ng-template` con, nên `let-row` luôn là `any` dù có khai generic.
 */

export interface DataTableCellContext<T = any> {
  $implicit: T;
  value: unknown;
  /** Vị trí trong trang đang hiện (0-based). */
  index: number;
  column: DataTableColumn<T>;
}

export interface DataTableHeaderContext<T = any> {
  $implicit: DataTableColumn<T>;
}

export interface DataTableErrorContext {
  $implicit: string;
}

/** Cỡ `ol-button` của thanh hàng loạt. */
export type DataTableBulkButtonSize = Extract<ButtonSize, 'sm' | 'l'>;

export interface DataTableBulkActionsContext<T = any> {
  /**
   * Dòng đã chọn mà bảng CÓ dữ liệu: dòng đã từng nằm trong `rows` (hoặc lấy
   * qua "Chọn tất cả N"). Khoá app tự đặt vào `selectedKeys` mà bảng chưa từng
   * thấy dòng thì không có ở đây — khi đó `rows.length < count`. Thao tác theo
   * khoá (xoá, gửi API) dùng `keys`.
   */
  $implicit: T[];
  /** MỌI khoá đang chọn (mọi trang), kể cả khoá chưa từng thấy dòng. */
  keys: DataTableRowKey[];
  /** Số khoá đang chọn (= `keys.length`) — số hiện ở "Đã chọn N". */
  count: number;
  /**
   * Cỡ `ol-button` thanh đang dùng: `'l'` (48px, ≥ 44px vùng chạm) trên thiết
   * bị cảm ứng, `'sm'` khi dùng chuột — nút của app trong thanh đặt `[size]="buttonSize"`
   * để cao bằng "Bỏ chọn".
   */
  buttonSize: DataTableBulkButtonSize;
}

export interface DataTableFilterContext<T = any> {
  /** Giá trị đang lọc của cột (`filters()[key] ?? []`). */
  $implicit: readonly unknown[];
  column: DataTableColumn<T>;
  /**
   * Mode `client`: các giá trị KHÁC NHAU của cột trên TOÀN BỘ `rows` (không
   * phải dòng sau lọc — lọc theo một giá trị không được làm mất các lựa chọn
   * còn lại), bỏ ô trống, đã sắp như `sortRows` (Collator `vi`, số so số).
   * Mode `server`: `[]` — app tự có danh sách.
   */
  options: readonly unknown[];
  /** Ghi giá trị lọc của cột vào `filters` (mảng rỗng = bỏ lọc cột). */
  setValues: (values: readonly unknown[]) => void;
  /** Bỏ lọc cột này. */
  clear: () => void;
  /** Đóng bảng nổi lọc (tiêu điểm về nút phễu). */
  close: () => void;
}

export interface DataTableCardActionsContext<T = any> {
  $implicit: T;
  /**
   * Cỡ `ol-button` nên dùng: `'l'` (48px, ≥ 44px vùng chạm) trên thiết
   * bị cảm ứng, `'sm'` khi dùng chuột — như thanh hàng loạt.
   */
  buttonSize: DataTableBulkButtonSize;
}

/** `<ng-template olDataTableCell="key" let-row let-value="value" let-index="index">` */
@Directive({ selector: 'ng-template[olDataTableCell]', standalone: true })
export class OlDataTableCell {
  readonly key = input.required<string>({ alias: 'olDataTableCell' });
  readonly template: TemplateRef<DataTableCellContext>;

  constructor() {
    this.template = inject(TemplateRef);
  }

  static ngTemplateContextGuard(_dir: OlDataTableCell, ctx: unknown): ctx is DataTableCellContext {
    return true;
  }
}

/** `<ng-template olDataTableHeader="key" let-column>` — nội dung tiêu đề cột. */
@Directive({ selector: 'ng-template[olDataTableHeader]', standalone: true })
export class OlDataTableHeader {
  readonly key = input.required<string>({ alias: 'olDataTableHeader' });
  readonly template: TemplateRef<DataTableHeaderContext>;

  constructor() {
    this.template = inject(TemplateRef);
  }

  static ngTemplateContextGuard(
    _dir: OlDataTableHeader,
    ctx: unknown,
  ): ctx is DataTableHeaderContext {
    return true;
  }
}

/**
 * `<ng-template olDataTableFilter="key" let-values let-options="options" let-setValues="setValues" let-clear="clear">`
 * — nội dung bảng nổi lọc của cột, mở từ nút phễu trong tiêu đề.
 */
@Directive({ selector: 'ng-template[olDataTableFilter]', standalone: true })
export class OlDataTableFilter {
  readonly key = input.required<string>({ alias: 'olDataTableFilter' });
  readonly template: TemplateRef<DataTableFilterContext>;

  constructor() {
    this.template = inject(TemplateRef);
  }

  static ngTemplateContextGuard(
    _dir: OlDataTableFilter,
    ctx: unknown,
  ): ctx is DataTableFilterContext {
    return true;
  }
}

/** `<ng-template olDataTableEmpty>` — thay khối `ol-empty` mặc định. */
@Directive({ selector: 'ng-template[olDataTableEmpty]', standalone: true })
export class OlDataTableEmpty {
  readonly template: TemplateRef<unknown>;

  constructor() {
    this.template = inject(TemplateRef);
  }
}

/** `<ng-template olDataTableError let-error>` — thay khối lỗi mặc định. */
@Directive({ selector: 'ng-template[olDataTableError]', standalone: true })
export class OlDataTableError {
  readonly template: TemplateRef<DataTableErrorContext>;

  constructor() {
    this.template = inject(TemplateRef);
  }

  static ngTemplateContextGuard(
    _dir: OlDataTableError,
    ctx: unknown,
  ): ctx is DataTableErrorContext {
    return true;
  }
}

/** `<ng-template olDataTableBulkActions let-rows let-keys="keys" let-count="count" let-size="buttonSize">` — nút trong thanh hàng loạt. */
@Directive({ selector: 'ng-template[olDataTableBulkActions]', standalone: true })
export class OlDataTableBulkActions {
  readonly template: TemplateRef<DataTableBulkActionsContext>;

  constructor() {
    this.template = inject(TemplateRef);
  }

  static ngTemplateContextGuard(
    _dir: OlDataTableBulkActions,
    ctx: unknown,
  ): ctx is DataTableBulkActionsContext {
    return true;
  }
}

/**
 * `<ng-template olDataTableCardActions let-row let-size="buttonSize">` — thao tác nhanh ở chân thẻ
 * (view `card` / `grid`, và mọi bảng khi khối hẹp). Máy có chuột: hiện khi rê
 * chuột lên thẻ hoặc tiêu điểm trong thẻ; màn cảm ứng: luôn hiện. Bấm trong
 * vùng này không phát `rowClick`.
 */
@Directive({ selector: 'ng-template[olDataTableCardActions]', standalone: true })
export class OlDataTableCardActions {
  readonly template: TemplateRef<DataTableCardActionsContext>;

  constructor() {
    this.template = inject(TemplateRef);
  }

  static ngTemplateContextGuard(
    _dir: OlDataTableCardActions,
    ctx: unknown,
  ): ctx is DataTableCardActionsContext {
    return true;
  }
}

/** Gom sẵn để `imports: [OlDataTable, OL_DATA_TABLE_TEMPLATES]`. */
export const OL_DATA_TABLE_TEMPLATES = [
  OlDataTableCell,
  OlDataTableHeader,
  OlDataTableFilter,
  OlDataTableEmpty,
  OlDataTableError,
  OlDataTableBulkActions,
  OlDataTableCardActions,
] as const;
