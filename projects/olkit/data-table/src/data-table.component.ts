import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  contentChild,
  contentChildren,
  effect,
  inject,
  input,
  isDevMode,
  model,
  output,
  signal,
  untracked,
  viewChild,
  type OnInit,
  type OutputRefSubscription,
  type TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlPagination, type PaginationType } from '@edmicro/olkit/pagination';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlTableRow } from '@edmicro/olkit/table';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

import {
  columnValue,
  distinctColumnValues,
  filterRows,
  pageCountOf,
  paginate,
  sortBy,
} from './data-table-client';
import { buildExportTable } from './data-table-export';
import { OlDataTableHeaderFilter } from './data-table-header-filter.component';
import {
  DATA_TABLE_INDEX_WIDTH,
  DATA_TABLE_MENU_WIDTH,
  DATA_TABLE_SELECT_WIDTH,
  DATA_TABLE_RESIZE_MAX,
  DATA_TABLE_RESIZE_MIN,
  computeColumnLayout,
  resolveUserColumns,
} from './data-table-layout';
import {
  clearPrefs,
  readPrefs,
  resolvePrefsStorage,
  writePrefs,
  type DataTableStoredPrefs,
} from './data-table-prefs';
import { OlDataTableRowMenu } from './data-table-row-menu.component';
import {
  OlDataTableBulkActions,
  OlDataTableCardActions,
  OlDataTableCell,
  OlDataTableEmpty,
  OlDataTableError,
  OlDataTableFilter,
  OlDataTableHeader,
  type DataTableBulkActionsContext,
  type DataTableBulkButtonSize,
  type DataTableCardActionsContext,
  type DataTableCellContext,
  type DataTableFilterContext,
  type DataTableHeaderContext,
} from './data-table-templates';
import type {
  DataTableCardRole,
  DataTableColumn,
  DataTableAppearance,
  DataTableHeaderStyle,
  DataTableDensity,
  DataTableExportEvent,
  DataTableExportScope,
  DataTableFilters,
  DataTableMenuAnchor,
  DataTableMenuItem,
  DataTableMenuSelectEvent,
  DataTableMode,
  DataTablePageEvent,
  DataTableRowClickEvent,
  DataTableRowKey,
  DataTableRowMenuCloseEvent,
  DataTableSort,
  DataTableSortDirection,
  DataTableView,
} from './data-table.types';

/**
 * Phần tử tương tác bên trong ô: bấm vào đây là thao tác của phần tử đó,
 * KHÔNG phải "mở dòng". Thiếu bộ lọc này thì bấm nút "Sửa" trong ô vừa sửa
 * vừa mở chi tiết dòng; bấm `ol-select` (khung là `div[role=combobox]`) hay
 * ô chọn giờ cũng vậy.
 *
 * `[tabindex]` bắt mọi phần tử tự làm cho focus được — nhưng chính dòng cũng
 * có `tabindex=0`, nên `onRowClick` chỉ tính phần tử nằm TRONG dòng.
 */
const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[role=button]',
  '[role=menuitem]',
  '[role=menuitemcheckbox]',
  '[role=menuitemradio]',
  '[role=combobox]',
  '[role=checkbox]',
  '[role=switch]',
  '[role=radio]',
  '[role=tab]',
  '[role=option]',
  '[role=link]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
  '[data-ol-no-row-click]',
].join(', ');

/**
 * Đệm dọc của ô theo mật độ. Chữ `text-sm` dòng 20px, hàng cao = 2 × đệm + 20
 * (chưa tính viền dưới 1px):
 *   comfortable `py-4.5` (18px, `--spacing-4_5`) → 18 + 20 + 18 = 56px
 *   default     `py-3.5` (14px)                  → 14 + 20 + 14 = 48px
 *   compact     `py-2.5` (10px)                  → 10 + 20 + 10 = 40px
 * Trước đây comfortable là `py-4` → 52px, lệch chú thích 56px.
 */
const CELL_PADDING: Record<DataTableDensity, string> = {
  comfortable: 'py-4.5',
  default: 'py-3.5',
  compact: 'py-2.5',
};

/** Bậc dưới `compact` (xem `dense`): `h-8` trong ô bảng là cao tối thiểu 32px, đệm 4px đủ chỗ cho huy hiệu 24px. */
const DENSE_PADDING = 'h-8 py-1';

/**
 * Đệm ngang + cỡ chữ ô theo mật độ. Gọn: 12px hai bên, chữ 13px dòng 20px
 * (như bảng Mantine của ds-admin: `fontSizes.sm` 13px) — hàng một dòng vẫn
 * 40px nhưng cột sát hơn 8px/ô; trước đó gọn chỉ bớt đệm dọc, ô 16px hai bên
 * để khoảng trắng giữa cột rộng như mật độ thường (đo cf-admin 1440, 16/12/2026).
 */
const CELL_INLINE: Record<DataTableDensity, string> = {
  comfortable: 'px-4 text-sm',
  default: 'px-4 text-sm',
  compact: 'px-3 text-[0.8125rem] leading-5',
};

/**
 * Khối cuộn dọc gần nhất bọc bảng; `null` = cuộn cả trang.
 *
 * Không tin riêng `overflow-y`: khối chỉ khai `overflow-x: auto` cũng được trình
 * duyệt tính ra `overflow-y: auto`. Thử kéo cao bảng: khối cao theo nội dung thì
 * lớn lên theo, khối cuộn thật thì giữ nguyên chiều cao.
 */
export function fitScroller(element: HTMLElement): HTMLElement | null {
  const doc = element.ownerDocument;
  for (let node = element.parentElement; node && node !== doc.body; node = node.parentElement) {
    if (!/auto|scroll/.test(getComputedStyle(node).overflowY)) continue;
    const before = node.clientHeight;
    const minHeight = element.style.minHeight;
    element.style.minHeight = '100000px';
    const bounded = node.clientHeight === before;
    element.style.minHeight = minHeight;
    if (bounded) return node;
  }
  return null;
}

/**
 * Đỉnh khung, phần nằm dưới khung và chiều cao vùng nhìn cho `fitViewport`.
 *
 * Bảng nằm trong khối cuộn riêng (`<main class="overflow-y-auto">` cao 100dvh)
 * thì đo theo khối đó: `scrollHeight` của trang luôn bằng khung nhìn nên cách đo
 * cả trang cho khung bảng cao bằng nội dung, phân trang rơi khỏi màn (cf-admin
 * 22/12/2026: khung 2901px trên màn 900px).
 *
 * `below` cộng đệm + phần tử đứng SAU ở từng cấp, không lấy `scrollHeight`:
 * khối cuộn chưa đầy thì `scrollHeight` gồm cả khoảng trống, bảng không giãn ra.
 */
export function measureFitArea(
  element: HTMLElement,
  scroller: HTMLElement | null,
): {
  top: number;
  below: number;
  height: number;
} {
  const doc = element.ownerDocument;
  const view = doc.defaultView ?? globalThis.window;
  const rect = element.getBoundingClientRect();
  if (!scroller) {
    return {
      top: rect.top + view.scrollY,
      below: doc.documentElement.scrollHeight - (rect.bottom + view.scrollY),
      height: view.innerHeight,
    };
  }
  let below = 0;
  for (let node = element; node !== scroller; node = node.parentElement as HTMLElement) {
    const bottom = node.getBoundingClientRect().bottom;
    let last = bottom;
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      const area = next.getBoundingClientRect();
      if (area.height === 0 || /absolute|fixed/.test(getComputedStyle(next).position)) continue;
      last = Math.max(last, area.bottom);
    }
    const style = getComputedStyle(node.parentElement as HTMLElement);
    below +=
      last -
      bottom +
      (parseFloat(style.paddingBottom) || 0) +
      (parseFloat(style.borderBottomWidth) || 0);
  }
  const outer = scroller.getBoundingClientRect();
  return {
    top: rect.top - outer.top - scroller.clientTop + scroller.scrollTop,
    // `clientHeight` đã trừ viền của khối cuộn.
    below: below - (parseFloat(getComputedStyle(scroller).borderBottomWidth) || 0),
    height: scroller.clientHeight,
  };
}

/**
 * Chiều cao (px) để khung bảng chạm đáy khung nhìn khi `fitViewport`:
 * `innerHeight − đỉnh khung (theo tài liệu) − phần nằm dưới khung` (viền thẻ,
 * đệm layout, khối khác). `null` khi hẹp hơn `minWidth` — điện thoại cuộn cả
 * trang. Làm tròn LÊN phần bị chiếm: đỉnh lẻ (240,6px) làm tròn xuống thì trang
 * lòi 1px cuộn (đo cf-admin 16/12/2026).
 */
export function fitViewportHeight(
  top: number,
  below: number,
  viewport: { width: number; height: number },
  minWidth: number,
  minHeight: number,
): number | null {
  if (viewport.width < minWidth) return null;
  return Math.max(minHeight, viewport.height - Math.ceil(top + below));
}

const ALIGN_TEXT = { start: 'text-start', center: 'text-center', end: 'text-end' } as const;
const ALIGN_FLEX = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
} as const;

let nextId = 0;

/** Chữ tự cắt "…" trong template thì xuống dòng. `*=` để bắt cả `@xl:truncate`. */
const WRAP_TRUNCATED =
  '[&_[class*=truncate]]:whitespace-normal [&_[class*=truncate]]:wrap-anywhere';

/** Số dòng xương tối đa khi đang tải — đủ lấp khung, không dựng cả trang 100 dòng. */
const MAX_SKELETON_ROWS = 20;

/** Khối hẹp hơn mức này thì phân trang chỉ còn hai mũi tên + "x trên y". */
const COMPACT_PAGINATION_BELOW = 640;
/** Khối hẹp hơn mức này thì bỏ dòng "Hiển thị x - y trong z". */
const COMPACT_PAGINATION_TEXT_BELOW = 480;
/**
 * Khối hẹp hơn mức này coi là màn cảm ứng: ô chọn và nút "⋯" nở ra ≥ 44px
 * (Apple HIG). Trên đó 36px — đủ cho chuột mà không
 * làm hàng mật độ "Gọn" (40px) phình ra.
 */
const TOUCH_TARGET_BELOW = 768;
/**
 * Khối hẹp hơn mức này: nút "Chọn tất cả N" bỏ số (số vẫn đọc qua chữ
 * `sr-only`) để hàng 1 của thanh vừa "Đã chọn N" + nút + ✕ ở 375px.
 */
const BULK_SHORT_LABEL_BELOW = 480;

/** Số thẻ xương khi đang tải ở chế độ thẻ/lưới: đủ lấp màn điện thoại, không dựng cả trang. */
const MIN_SKELETON_CARDS = 3;
const MAX_SKELETON_CARDS = 5;

/** Mặc định của các tuỳ chọn người dùng khi app không truyền. */
const DEFAULT_VIEW: DataTableView = 'table';
const DEFAULT_DENSITY: DataTableDensity = 'default';

/**
 * Ô "rỗng" trên thẻ: ẩn hẳn cả nhãn lẫn giá trị. Bảng in "–" cho ô rỗng để
 * giữ cột thẳng hàng; thẻ không có cột nên một dòng "Email: –" chỉ là nhiễu
 * (dữ liệu thật hay trả `'-'`, `'—'` sẵn từ API).
 */
const CARD_BLANK_TEXT = new Set(['', '-', '–', '—']);

/** Chuột phải lên các phần tử này giữ menu trình duyệt (mở liên kết tab mới, dán…). */
const NATIVE_CONTEXT_MENU_SELECTOR =
  'a[href], input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** Phần tử nhận tiêu điểm bằng Tab — để đi tiếp sau khi Tab đóng menu dòng. */
const TABBABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** `matchMedia('(pointer: coarse)')`, `null` khi không có hoặc ném (SSR, môi trường test cũ). */
function coarsePointerQuery(): MediaQueryList | null {
  try {
    return globalThis.matchMedia?.('(pointer: coarse)') ?? null;
  } catch {
    return null;
  }
}

const formatCount = (value: number) => value.toLocaleString('vi-VN');

/** Một mảng rỗng dùng chung: `filterValues` không đổi tham chiếu mỗi lượt tính. */
const EMPTY_VALUES: readonly unknown[] = Object.freeze([]);

/** Ba tuỳ chọn người dùng đổi được, `hiddenColumns: null` = theo `defaultHidden`. */
interface DataTableUserPrefs {
  hiddenColumns: string[] | null;
  view: DataTableView;
  density: DataTableDensity;
}

interface RowMenuState<T> {
  row: T;
  /** `String(key)` của dòng, `null` khi mở cho dòng không nằm trong trang. */
  key: string | null;
  items: DataTableMenuItem[];
  anchor: DataTableMenuAnchor;
  /** Nút "⋯" đã mở menu — bấm lại nó không tính là bấm ngoài. */
  opener: HTMLElement | null;
  autoFocus: boolean;
  /** Đóng bằng Escape / Tab / chọn mục thì trả tiêu điểm về đây. */
  returnFocus: HTMLElement | null;
}

interface HeaderCellView<T> {
  column: DataTableColumn<T>;
  width: number | null;
  thClass: string;
  buttonClass: string;
  sortable: boolean;
  direction: DataTableSortDirection | null;
  ariaSort: 'ascending' | 'descending' | 'none' | null;
  icon: string;
  iconClass: string;
  template: TemplateRef<DataTableHeaderContext> | null;
  /** Template `olDataTableFilter` của cột — có thì tiêu đề có nút phễu. */
  filterTemplate: TemplateRef<DataTableFilterContext> | null;
  /** `filters()[key] ?? []`. */
  filterValues: readonly unknown[];
  /** Mode client: giá trị khác nhau của cột; server: `[]`. */
  filterOptions: readonly unknown[];
}

interface BodyCellView<T> {
  column: DataTableColumn<T>;
  /** Ô một dòng cắt "…" (`cellOverflow` / `column.wrap`). */
  truncate: boolean;
  /** Căn thanh xương theo cột. */
  skeletonAlign: string;
  tdClass: string;
  template: TemplateRef<DataTableCellContext> | null;
}

interface CardCellView<T> {
  column: DataTableColumn<T>;
  value: unknown;
  template: TemplateRef<DataTableCellContext> | null;
}

/** Một dòng ở dạng thẻ: các ô đã chia theo `column.card` và bỏ ô rỗng. */
interface CardView<T> {
  view: RowView<T>;
  /** Cột `title`, kể cả khi rỗng (thẻ luôn có dòng tiêu đề). */
  title: CardCellView<T>[];
  subtitle: CardCellView<T>[];
  badges: CardCellView<T>[];
  meta: CardCellView<T>[];
  /** Ngữ cảnh `olDataTableCardActions`, tính sẵn — không dựng object mới mỗi lượt CD. */
  actions: DataTableCardActionsContext<T>;
}

interface RowView<T> {
  row: T;
  key: DataTableRowKey;
  /**
   * Dòng thiếu khoá (`rowKey` không ra chuỗi/số) → `key` là `__index_<i>`
   * theo vị trí. Khoá đó trùng giữa các trang nên dòng này KHÔNG chọn được.
   */
  missingKey: boolean;
  /** Ô chọn bị khóa: thiếu khoá hoặc `rowSelectable` không cho. */
  selectLocked: boolean;
  /** Lý do khóa từ `rowSelectable`, rỗng khi không có. */
  lockReason: string;
  /** `String(key)` — khoá so sánh chọn/menu (khoá số và chuỗi "1" là một). */
  keyString: string;
  /** Tên dòng cho nhãn đọc màn hình: giá trị cột người dùng đầu tiên. */
  label: string;
  /** `rowMenu(row)` có mục nào không — không có thì không vẽ nút "⋯". */
  hasMenu: boolean;
  index: number;
  number: number;
  active: boolean;
  /** Giá trị ô theo `column.key`, tính sẵn một lần — khỏi gọi rows × cột mỗi lượt CD. */
  values: Record<string, unknown>;
}

/**
 * Bảng dữ liệu theo cột: khai `columns` + `rows`, bảng tự vẽ tiêu đề, ô, STT,
 * phân trang, sắp xếp, trạng thái đang tải / rỗng / lỗi và tự ẩn cột khi khối
 * hẹp. Hàng dùng lại `ol-table-row` (5 trạng thái Figma), chân dùng
 * `ol-pagination`, rỗng dùng `ol-empty`, xương dùng `ol-skeleton`.
 *
 * Không bọc trong `ol-table`: vỏ đó có `overflow-x-auto` cố định, mà khung
 * cuộn ngang làm `thead` dính theo khung chứ không theo trang. Ở đây khung chỉ
 * bật cuộn ngang khi bảng thật sự rộng hơn khối (xem `scrollerClass`).
 *
 * Gói 2a: nhánh `mode="server"` (bảng không tự lọc/sắp/cắt trang).
 * Gói 2b: chọn nhiều giữ qua trang + thanh hàng loạt, menu dòng dùng chung
 * (`ol-data-table-row-menu`), xuất theo phạm vi (`requestExport`).
 * Gói 2c: `mode="client"` (tìm không dấu, lọc nhiều giá trị, sắp Collator
 * `vi`, cắt trang — `data-table-client.ts`) và lọc trong tiêu đề
 * (`olDataTableFilter` → nút phễu mở `ol-popover`).
 * Gói 2d: chế độ xem Bảng/Gọn/Thẻ/Lưới (`view`, `effectiveView`), khối hẹp
 * hơn `cardBreakpoint` luôn vẽ thẻ (`ol-card`, vai trò ô theo `column.card`),
 * lưu tuỳ chọn theo `storageKey` (`data-table-prefs.ts`).
 */
@Component({
  selector: 'ol-data-table',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    OlIcon,
    OlBadge,
    OlButton,
    OlCard,
    OlCheckbox,
    OlDataTableHeaderFilter,
    OlDataTableRowMenu,
    OlEmpty,
    OlPagination,
    OlSkeleton,
    OlTableRow,
    OlTooltipDirective,
  ],
  templateUrl: './data-table.component.html',
  styles: `
    .ol-data-table-progress {
      position: absolute;
      inset: 0 0 auto;
      z-index: 30;
      height: 2px;
      overflow: hidden;
      opacity: 0;
      animation: olDataTableProgressIn 150ms 120ms ease-out forwards;
    }
    .ol-data-table-progress::before {
      content: '';
      position: absolute;
      inset-block: 0;
      width: 35%;
      border-radius: 9999px;
      background: var(--color-brand);
      animation: olDataTableProgress 1.1s ease-in-out infinite;
    }
    @keyframes olDataTableProgressIn {
      to {
        opacity: 1;
      }
    }
    @keyframes olDataTableProgress {
      from {
        transform: translateX(-100%);
      }
      to {
        transform: translateX(290%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ol-data-table-progress::before {
        width: 100%;
        animation: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full min-w-0',
    '[attr.data-mode]': 'mode()',
    '[attr.data-view]': 'effectiveView()',
  },
  providers: [
    provideOlIcons({
      data_table_sort:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M8 9.5 12 5.5l4 4M8 14.5l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      data_table_sort_asc:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M12 19V5m0 0-6 6m6-6 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      data_table_sort_desc:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M12 5v14m0 0 6-6m-6 6-6-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      data_table_filter:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M4 5h16l-6 7.5V18l-4 2v-7.5L4 5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      data_table_hide:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.7 9.7 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.3-2.3 3.5M6.6 6.6C4.6 8 3.1 10 2.5 12c1 2.5 4.5 7 9.5 7 1.8 0 3.4-.6 4.8-1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      data_table_more:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="19" cy="12" r="1.75"/></svg>',
    }),
  ],
})
export class OlDataTable<T = any> implements OnInit {
  private readonly destroyRef: DestroyRef;
  private readonly injector: Injector;

  // ---- Dữ liệu ----
  readonly columns = input.required<DataTableColumn<T>[]>();
  readonly rows = input<T[]>([]);
  readonly rowKey = input<string | ((row: T) => DataTableRowKey)>('id');
  /**
   * Tên dòng cho bộ đọc màn hình ("Chọn …", "Thao tác cho …"). Trống thì lấy
   * giá trị cột đầu — truyền khi cột đầu là mã.
   */
  readonly rowLabel = input<((row: T) => string) | null>(null);
  /**
   * `server` (mặc định): `rows` là ĐÚNG một trang; bảng không tự tìm/lọc/sắp
   * — `search`, `filters`, `sort` chỉ là trạng thái để app gọi API.
   * `client`: `rows` là TOÀN BỘ dữ liệu; bảng tự tìm (không dấu), lọc, sắp
   * (Collator `vi`) và cắt trang.
   */
  readonly mode = input<DataTableMode>('server');
  /** Server: tổng bản ghi; `null` = số dòng đang có. Client: bỏ qua (tự đếm sau lọc). */
  readonly total = input<number | null>(null);

  // ---- Phân trang ----
  /** 1-based như `ol-pagination`. */
  readonly pageIndex = model<number>(1);
  readonly pageSize = model<number>(20);
  readonly pageSizeOptions = input<number[]>([20, 50, 100]);
  /** Đơn vị ở chân bảng: "Hiển thị 1 - 20 trong 120 trường". */
  readonly paginationUnit = input<string>('bản ghi');
  /** `false` = không có chân trang. */
  readonly paginated = input<boolean>(true);

  // ---- Sắp xếp / cột ----
  /** Bấm tiêu đề cột có `sortKey`: tăng → giảm → bỏ. Server: chỉ đổi giá trị này. */
  readonly sort = model<DataTableSort | null>(null);
  /** `null` = theo `defaultHidden`. Cột `required` không bao giờ ẩn. */
  readonly hiddenColumns = model<string[] | null>(null);
  /**
   * Từ khoá tìm. Client: giữ dòng có MỘT cột `searchable !== false` (kể cả
   * cột đang ẩn) chứa từ khoá, so không dấu + không phân biệt hoa thường
   * ("nguyen" khớp "Nguyễn"). Server: bảng không tự lọc. Đổi → về trang 1.
   */
  readonly search = model<string>('');
  /**
   * Lọc nhiều giá trị theo cột (khoá = `column.key`). Client: dòng giữ lại
   * khi giá trị của cột nằm trong mảng (giá trị mảng: có phần tử chung); mảng
   * rỗng = không lọc. Server: chỉ hiện dấu "đang lọc". Đổi → về trang 1.
   */
  readonly filters = model<DataTableFilters>({});

  // ---- Trạng thái ----
  readonly loading = input<boolean>(false);
  /**
   * Tải lại khi ĐANG có dòng (sắp xếp, đổi trang, lọc, làm mới):
   * - `'keep'`: giữ dòng cũ, mờ đi, khóa bấm, vạch chạy ở mép trên. Bảng không
   *   đổi chiều cao nên không giật.
   * - `'skeleton'`: luôn thay bằng khung xương, dùng khi dòng cũ thuộc đối
   *   tượng khác hẳn và không được phép còn thấy.
   * Chưa có dòng nào thì luôn là khung xương.
   */
  readonly loadingMode = input<'keep' | 'skeleton'>('keep');
  /** Khác `null` = trạng thái lỗi, có nút "Thử lại" phát `retry`. */
  readonly error = input<string | null>(null);

  // ---- Hiển thị ----
  /**
   * Dòng đang xem — tô nền `bg-brand-softer` (cùng màu "Đã chọn" của
   * `ol-table-row`) và gắn `aria-current="true"`. KHÔNG dùng
   * `ol-table-row [selected]`: nó sinh `aria-selected`, vô nghĩa trên `<table>`
   * thường và sẽ lẫn với chọn nhiều dòng.
   */
  readonly activeKey = input<DataTableRowKey | null>(null);
  readonly showIndex = input<boolean>(false);
  /** `null` = `(pageIndex - 1) * pageSize`. */
  readonly indexOffset = input<number | null>(null);
  /**
   * px: khung cao cố định, thân cuộn dọc, tiêu đề + chân dính. `null` = theo
   * nội dung — khi đó tiêu đề dính theo TRANG, cách mép trên một khoảng bằng
   * biến CSS `--ol-data-table-sticky-top` (mặc định `0px`). App có thanh đầu
   * trang cố định thì đặt biến này bằng chiều cao thanh, vd
   * `ol-data-table { --ol-data-table-sticky-top: 64px; }`. Có thanh điều
   * hướng cố định ở đáy thì đặt `--ol-data-table-sticky-bottom` tương tự, nếu
   * không thanh chọn nhiều nằm khuất phía sau.
   */
  readonly height = input<number | null>(null);
  /**
   * Khung cao vừa khung nhìn (như `flex-1 min-h-0` của bảng ds-admin): bảng tự
   * đo đỉnh khung và phần nằm dưới nó, đặt chiều cao để chạm đáy màn — thân
   * cuộn trong khung, tiêu đề dính, phân trang luôn ở đáy. Đo lại khi trang
   * đổi cao (thanh lọc, chip) hoặc đổi cỡ cửa sổ. `height` có giá trị thì thắng.
   * Hẹp hơn `fitViewportMinWidth` thì theo nội dung (cuộn cả trang).
   */
  readonly fitViewport = input<boolean>(false);
  /** Bề ngang khung nhìn tối thiểu để `fitViewport` có hiệu lực. */
  readonly fitViewportMinWidth = input<number>(768);
  /** `fitViewport` không thu khung thấp hơn mức này dù đầu trang cao. */
  readonly fitViewportMinHeight = input<number>(360);
  /**
   * `false` = bỏ viền + bo góc của khung: bảng đặt sát mép trong một thẻ đã có
   * viền (thanh điều khiển + bảng chung một khung) — không thì thành hai lớp
   * viền và lộ góc bo của khung bảng ở hàng tiêu đề (gap G53 của cf-admin).
   */
  readonly bordered = input<boolean>(true);
  /**
   * Chữ dài trong ô: `'wrap'` xuống dòng (mặc định, như trước), `'truncate'`
   * một dòng cắt "…", rê chuột hiện đủ qua `title` (chỉ khi thật sự bị cắt).
   * Cột đặt `wrap` riêng thì thắng. Template ô tự dựng khối (`div`) cần tự
   * gắn `truncate` / `min-w-0` cho dòng muốn cắt.
   *
   * `'wrap-all'`: hiện đủ mọi chữ, kể cả dòng template tự gắn `truncate` và cột `wrap: false`,
   * `maxLines`. Cho công tắc "Hiện đủ chữ dài" của người dùng.
   */
  readonly cellOverflow = input<'wrap' | 'truncate' | 'wrap-all'>('wrap');
  /**
   * `plain`: tiêu đề cột chữ thường trên nền xám nhạt, chân trang nút không
   * viền — cho bảng quản trị nhiều dòng. `default`: tiêu đề in hoa nền xanh nhạt.
   */
  readonly appearance = input<DataTableAppearance>('default');
  /**
   * Kiểu hàng tiêu đề, tách khỏi `appearance` (vốn đổi cả phân trang). `strong`: in hoa, nền xanh
   * nhạt; `plain`: chữ thường, nền xám; `auto`: theo `appearance`.
   */
  readonly headerStyle = input<DataTableHeaderStyle>('auto');
  private readonly plainHeader = computed(() => {
    const style = this.headerStyle();
    return style === 'auto' ? this.appearance() === 'plain' : style !== 'strong';
  });
  private readonly headerTone = computed(() =>
    this.plainHeader()
      ? {
          bg: 'bg-neutral-secondary-soft',
          text: 'text-xs font-medium text-body-subtle',
          button: 'font-medium',
        }
      : {
          bg: 'bg-brand-softer',
          text: 'text-xs font-semibold uppercase tracking-wide text-body',
          button: 'font-semibold uppercase tracking-wide',
        },
  );
  /**
   * Kéo mép phải tiêu đề để đổi bề rộng cột (phím ←/→ khi mép đang focus), bấm
   * đúp để về mặc định. Bề rộng lưu cùng `storageKey`, `resetPrefs()` xoá.
   */
  readonly columnsResizable = input<boolean>(false);
  readonly striped = input<boolean>(false);
  readonly cellBorder = input<boolean>(false);
  readonly stickyActions = input<boolean>(false);
  private readonly resizedWidths = signal<Record<string, number>>({});
  /** Khoá cột đang kéo: mép sáng, và chưa ghi `localStorage` tới khi thả. */
  protected readonly resizingKey = signal<string | null>(null);
  /** Mật độ hàng. View `'compact'` luôn vẽ mật độ gọn mà KHÔNG đổi model này. */
  readonly density = model<DataTableDensity>(DEFAULT_DENSITY);
  /**
   * Bảng / Gọn / Thẻ / Lưới người dùng chọn. Thứ thật sự vẽ là
   * `effectiveView()`: khối hẹp hơn `cardBreakpoint` luôn là thẻ.
   */
  readonly view = model<DataTableView>(DEFAULT_VIEW);
  /** Chế độ được phép; `view` ngoài danh sách này vẽ như `'table'`. */
  readonly allowedViews = input<DataTableView[]>(['table', 'compact', 'card']);
  /**
   * Khối (bề rộng khung bảng, KHÔNG phải viewport) hẹp hơn mức này → luôn vẽ
   * thẻ. `0` = không bao giờ tự chuyển (vd bảng cần chọn nhiều trên điện thoại).
   */
  readonly cardBreakpoint = input<number>(768);
  /**
   * Có = nhớ `{ hiddenColumns, view, density }` người dùng chọn ở
   * `localStorage['ol-data-table:' + storageKey]`. Đọc khi khởi tạo (tuỳ chọn
   * đã lưu thắng giá trị app truyền vào) và mỗi khi khoá đổi, ghi mỗi lần đổi
   * về sau. Khoá phải RIÊNG cho mỗi bảng (hai bảng chung khoá đè lẫn nhau).
   */
  readonly storageKey = input<string | null>(null);
  readonly emptyTitle = input<string>('Không có dữ liệu');
  readonly emptyDescription = input<string>('');
  readonly ariaLabel = input<string>('Bảng dữ liệu');

  // ---- Chọn nhiều / menu dòng / xuất ----
  /** Cột ô chọn đầu dòng + thanh thao tác hàng loạt. */
  readonly selectable = input<boolean>(false);
  /** Dạng thẻ cũng có ô chọn và thanh hàng loạt khi `selectable`. */
  readonly cardSelectable = input<boolean>(true);
  /**
   * Dòng nào chọn được. Trả `false` hoặc một chuỗi lý do thì ô chọn bị khóa, và
   * "Chọn cả trang", "Chọn tất cả N" bỏ qua dòng đó. Dòng đã nằm sẵn trong
   * `selectedKeys` giữ nguyên.
   */
  readonly rowSelectable = input<((row: T) => boolean | string) | null>(null);
  /**
   * Khoá các dòng đã chọn — giữ qua trang VÀ qua tìm/lọc: dòng đã chọn mà bị
   * lọc mất vẫn nằm trong lựa chọn (thanh vẫn đếm, `selectedRows()`, xuất
   * `'selected'` vẫn có) — lọc là để xem, không phải bỏ chọn. Bảng nhớ cả
   * DÒNG ứng với khoá (lúc dòng còn nằm trong `rows`), nên `selectedRows()` /
   * `selectionChange` vẫn có dòng của trang khác ở mode `server`.
   */
  readonly selectedKeys = model<DataTableRowKey[]>([]);
  /**
   * Lấy TOÀN BỘ dòng khớp điều kiện hiện tại — cho "Chọn tất cả N" và xuất
   * phạm vi `'all'`. Bắt buộc ở mode `server` nếu muốn hai việc đó; mode
   * `client` không có thì dùng dòng đang có.
   */
  readonly fetchAll = input<(() => Promise<T[]>) | null>(null);
  /** Có = cột "⋯" cuối dòng + chuột phải / Shift+F10 mở menu. */
  readonly rowMenu = input<((row: T) => DataTableMenuItem[]) | null>(null);

  /** Bảng đã huỷ: kết quả `fetchAll()` về muộn thì bỏ, không phát vào output đã huỷ (NG0953). */
  private destroyed = false;
  /**
   * Thế hệ lựa chọn: tăng mỗi lần lựa chọn đổi (`commitSelection`,
   * `clearSelection`). "Chọn tất cả N" ghi lại số này trước khi chờ
   * `fetchAll()`; về mà số đã khác (người dùng bỏ chọn / chọn thêm trong lúc
   * chờ) thì bỏ kết quả — không ghi đè thao tác mới hơn.
   */
  private selectionGeneration = 0;
  /** "Chọn tất cả N" đang chạy — gọi lại thì trả chính Promise này. */
  private pendingSelectAll: Promise<void> | null = null;
  /** Xuất `'all'` đang chạy — gọi lại thì trả chính Promise này. */
  private pendingExportAll: Promise<void> | null = null;
  /** Đã cảnh báo thiếu `rowKey` (một lần mỗi bảng). */
  private warnedMissingKey = false;

  // ---- Sự kiện ----
  readonly rowClick = output<DataTableRowClickEvent<T>>();
  readonly pageChange = output<DataTablePageEvent>();
  readonly retry = output<void>();
  /** Chọn một mục không bị khoá trong menu dòng. */
  readonly menuSelect = output<DataTableMenuSelectEvent<T>>();
  /** `requestExport()` đã gom xong dữ liệu — app tự ghi file (CSV/xlsx). */
  readonly exportRequest = output<DataTableExportEvent<T>>();
  /**
   * `requestExport('all')` bị bỏ vì `fetchAll`, `search` hoặc `filters` đổi trong lúc chờ: không có
   * `exportRequest`, app nên báo người dùng xuất lại.
   */
  readonly exportCancel = output<void>();
  /** Các dòng đã chọn, sau mỗi lần NGƯỜI DÙNG đổi chọn (không phát khi app đặt `selectedKeys`). */
  readonly selectionChange = output<T[]>();

  // ---- Template tuỳ biến ----
  private readonly cellTemplates = contentChildren(OlDataTableCell);
  private readonly headerTemplates = contentChildren(OlDataTableHeader);
  private readonly filterTemplates = contentChildren(OlDataTableFilter);
  protected readonly emptyTemplate = contentChild(OlDataTableEmpty);
  protected readonly errorTemplate = contentChild(OlDataTableError);
  protected readonly bulkActionsTemplate = contentChild(OlDataTableBulkActions);
  protected readonly cardActionsTemplate = contentChild(OlDataTableCardActions);

  private readonly box = viewChild<ElementRef<HTMLElement>>('box');
  /** Kết quả đo của `fitViewport`; `null` = chưa đo / hẹp / tắt. */
  private readonly fitHeight = signal<number | null>(null);
  /** Chiều cao khung thật sự vẽ: `height` của app, không có thì `fitViewport`. */
  protected readonly resolvedHeight = computed(
    () => this.height() ?? (this.fitViewport() ? this.fitHeight() : null),
  );
  /** DOM đã dựng (afterNextRender) — effect đo `fitViewport` chỉ chạy ở trình duyệt. */
  private readonly rendered = signal(false);
  private readonly rowMenuComponent = viewChild(OlDataTableRowMenu);

  /** Bề rộng nội dung khung ngoài; 0 = chưa đo được (SSR, jsdom). */
  protected readonly containerWidth = signal(0);

  /**
   * Số nơi đang nghe `(rowClick)`. Chỉ khi có người nghe dòng mới nhận focus
   * (`tabindex=0`), có con trỏ tay và nền rê chuột — dòng "bấm được" mà bấm
   * không ra gì là bẫy cho người dùng bàn phím.
   */
  private readonly rowClickListeners = signal(0);
  protected readonly clickable = computed(() => this.rowClickListeners() > 0);

  constructor() {
    this.destroyRef = inject(DestroyRef);
    this.injector = inject(Injector);
    this.destroyRef.onDestroy(() => (this.destroyed = true));

    // `output()` không cho biết có ai nghe; bọc `subscribe` (API công khai
    // của OutputRef) để đếm. Listener của template gắn SAU constructor nên
    // luôn đi qua bản bọc này.
    const emitter = this.rowClick;
    const subscribe = emitter.subscribe.bind(emitter);
    emitter.subscribe = (callback: (value: DataTableRowClickEvent<T>) => void) => {
      const subscription = subscribe(callback);
      this.rowClickListeners.update((n) => n + 1);
      let active = true;
      return {
        unsubscribe: () => {
          if (!active) return;
          active = false;
          subscription.unsubscribe();
          this.rowClickListeners.update((n) => Math.max(0, n - 1));
        },
      } satisfies OutputRefSubscription;
    };

    // Nhớ DÒNG của mọi khoá đang chọn khi dòng đó còn trong `rows` — sang
    // trang khác (server) `rows` không còn nó nữa. Khoá bị bỏ chọn thì quên.
    effect(() => {
      const selected = this.selectedKeySet();
      const current = this.currentRowsByKey();
      untracked(() => {
        let changed = false;
        for (const [key, row] of current) {
          if (selected.has(key) && this.rowCache.get(key) !== row) {
            this.rowCache.set(key, row);
            changed = true;
          }
        }
        for (const key of [...this.rowCache.keys()]) {
          if (!selected.has(key)) {
            this.rowCache.delete(key);
            changed = true;
          }
        }
        if (changed) this.rowCacheVersion.update((v) => v + 1);
      });
    });

    this.watchCoarsePointer();

    // Dòng thiếu khoá khi bật chọn: ô chọn của nó bị khoá — báo app MỘT lần.
    effect(() => {
      if (!this.selectable() || this.warnedMissingKey || !isDevMode()) return;
      if (!this.rowViews().some((v) => v.missingKey)) return;
      this.warnedMissingKey = true;
      console.warn(
        'ol-data-table: có dòng không lấy được khoá từ `rowKey` — ô chọn của dòng đó bị khoá. ' +
          'Đặt `rowKey` (tên trường hoặc hàm) trả về chuỗi/số duy nhất cho mỗi dòng.',
      );
    });

    // Đổi từ khoá / bộ lọc (cả hai mode): về trang 1, và mọi "Chọn tất cả N"
    // đang chờ (kết quả theo điều kiện CŨ) bị bỏ qua nhờ tăng thế hệ chọn.
    // Lần chạy đầu chỉ ghi nhận — trang app truyền vào lúc dựng được giữ.
    // App đặt `pageIndex` CÙNG đợt với từ khoá/bộ lọc (khôi phục từ URL
    // `?q=an&page=3`) thì giữ trang app đặt: effect nhớ `pageIndex` của lần
    // chạy trước nên phân biệt được trang đổi cùng lượt với trang cũ còn đó.
    let previousQuery: { search: string; filters: DataTableFilters; pageIndex: number } | null =
      null;
    effect(() => {
      const query = {
        search: this.search() ?? '',
        filters: this.filters() ?? {},
        pageIndex: this.pageIndex(),
      };
      untracked(() => {
        const before = previousQuery;
        previousQuery = query;
        if (!before) return;
        if (before.search === query.search && before.filters === query.filters) return;
        this.selectionGeneration++;
        if (query.pageIndex !== before.pageIndex) return;
        if (query.pageIndex !== 1) this.changePage(1, this.pageSize());
      });
    });

    // Đổi trang, cỡ trang, tìm, lọc: danh sách khác thì đọc lại từ dòng đầu. Không
    // theo `rows`: tải lại cùng trang phải giữ chỗ đang đọc.
    let scrollReady = false;
    effect(() => {
      this.pageIndex();
      this.pageSize();
      this.search();
      this.filters();
      const scroller = untracked(this.box)?.nativeElement.querySelector(
        '[data-ol-data-table-scroller]',
      );
      if (scrollReady && scroller) scroller.scrollTop = 0;
      scrollReady = true;
    });

    // Đổi trang / tải lại / tìm / lọc / sắp: nút "⋯" đang neo có thể đã bị gỡ
    // khỏi DOM. KHÔNG đọc `displayRows()` ở đây: nó cần `columns` (input bắt
    // buộc) mà effect tạo trong constructor có thể chạy trước khi input về
    // (NG0950, gặp ở trang docs).
    effect(() => {
      this.rows();
      this.pageIndex();
      this.pageSize();
      this.search();
      this.filters();
      this.sort();
      // Đổi bảng ↔ thẻ: nút "⋯" neo menu bị gỡ cùng dòng/thẻ cũ.
      this.effectiveView();
      untracked(() => {
        if (this.menuState()) this.menuState.set(null);
      });
    });

    effect((onCleanup) => {
      if (!this.rendered() || !this.fitViewport()) {
        untracked(() => this.fitHeight.set(null));
        return;
      }
      const minWidth = this.fitViewportMinWidth();
      const minHeight = this.fitViewportMinHeight();
      untracked(() => onCleanup(this.watchViewportFit(minWidth, minHeight)));
    });

    afterNextRender(() => {
      this.rendered.set(true);
      const element = this.box()?.nativeElement;
      if (!element) return;
      // Đo ĐỒNG BỘ trước khi chờ ResizeObserver: callback đầu của nó đến sau
      // một khung hình, khối hẹp sẽ hiện bảng một khung rồi mới nhảy sang thẻ.
      const width = Math.floor(element.clientWidth);
      if (width > 0) this.containerWidth.set(width);
      const Observer = globalThis.ResizeObserver;
      if (!Observer) return;
      const observer = new Observer((entries) => {
        const entry = entries[entries.length - 1];
        // Làm tròn xuống: số lẻ px dao động khi thanh cuộn hiện/ẩn làm cột
        // ẩn/hiện liên tục.
        if (entry) this.containerWidth.set(Math.floor(entry.contentRect.width));
      });
      observer.observe(element);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /**
   * Đo đỉnh khung + phần nằm dưới khung rồi đặt `fitHeight`. Theo dõi `body`
   * (đầu trang, chip lọc đổi cao làm đỉnh khung dời) và cỡ cửa sổ. Đổi chiều cao
   * khung không đổi đỉnh lẫn phần dưới nên không lặp vô hạn. Trả hàm gỡ.
   */
  private watchViewportFit(minWidth: number, minHeight: number): () => void {
    const view = globalThis.window;
    const doc = globalThis.document;
    if (!view || !doc) return () => undefined;
    let frame = 0;
    const Observer = globalThis.ResizeObserver;
    let observer: ResizeObserver | null = null;
    let scroller: HTMLElement | null = null;
    const observe = (element: HTMLElement): void => {
      if (!Observer) return;
      observer?.disconnect();
      observer = new Observer(measure);
      observer.observe(doc.body);
      // Khung cuộn riêng thì `body` cố định 100dvh, không đổi cỡ khi chip lọc hiện:
      // phải theo dõi các khối bọc bảng.
      for (let node = element.parentElement; scroller && node; node = node.parentElement) {
        observer.observe(node);
        if (node === scroller) break;
      }
    };
    const measure = (): void => {
      view.cancelAnimationFrame(frame);
      frame = view.requestAnimationFrame(() => {
        const element = this.box()?.nativeElement;
        if (!element) return;
        // Tìm lại mỗi lần đo: khung trang có thể chỉ thành khối cuộn từ một bề
        // ngang nào đó. Nhớ kết quả lúc mở trang thì mở ở cỡ điện thoại rồi phóng
        // rộng, bảng đo theo cả trang và sai chiều cao tới khi tải lại.
        const current = fitScroller(element);
        if (!observer || current !== scroller) {
          scroller = current;
          observe(element);
        }
        const { top, below, height } = measureFitArea(element, scroller);
        const next = fitViewportHeight(
          top,
          below,
          { width: view.innerWidth, height },
          minWidth,
          minHeight,
        );
        if (next !== this.fitHeight()) this.fitHeight.set(next);
      });
    };
    view.addEventListener('resize', measure);
    measure();
    return () => {
      view.cancelAnimationFrame(frame);
      observer?.disconnect();
      view.removeEventListener('resize', measure);
    };
  }

  /**
   * `cellOverflow: 'truncate'`: gắn `title` = chữ đầy đủ khi rê chuột vào ô
   * đang bị cắt (ô hoặc phần tử con tràn ngang), gỡ khi không cắt — tooltip
   * trình duyệt chỉ hiện lúc cần, không lặp lại chữ đang đọc được.
   */
  protected onCellPointerEnter(event: Event, truncated: boolean): void {
    if (!truncated) return;
    const cell = event.currentTarget as HTMLElement | null;
    if (!cell) return;
    // Bỏ chữ `sr-only`: khối 1px luôn "tràn" nên ô nào cũng bật tooltip.
    const inner = Array.from(cell.querySelectorAll<HTMLElement>('*:not(.sr-only)'));
    const overflowing = [cell, ...inner].some(
      (node) =>
        node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1,
    );
    const text = (cell.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (overflowing && text) cell.setAttribute('title', text);
    else cell.removeAttribute('title');
  }

  /**
   * Chốt bề rộng thật của mọi cột trước lần kéo đầu. Còn cột co giãn đứng trước
   * thì kéo cột sau nó, cột co giãn hẹp lại và mép đang kéo đứng yên tại chỗ.
   */
  private freezeWidths(header: HTMLElement): void {
    const cells = Array.from(
      header.closest('tr')?.querySelectorAll<HTMLElement>('th[data-column-key]') ?? [],
    );
    const next = { ...this.resizedWidths() };
    for (const cell of cells.slice(0, -1)) {
      const width = Math.round(cell.getBoundingClientRect().width);
      if (width > 0) next[cell.dataset['columnKey']!] = width;
    }
    this.resizedWidths.set(next);
  }

  protected readonly resizeMin = DATA_TABLE_RESIZE_MIN;
  protected readonly resizeMax = DATA_TABLE_RESIZE_MAX;

  /** Bề rộng đọc cho trình đọc màn hình; cột co giãn chưa kéo thì lấy mức nhỏ nhất của nó. */
  protected resizeValue(column: DataTableColumn<T>): number {
    const width = this.resizedWidths()[column.key] ?? column.width ?? column.minWidth;
    return typeof width === 'number' ? width : DATA_TABLE_RESIZE_MIN;
  }

  protected resizeText(column: DataTableColumn<T>): string {
    const width = this.resizedWidths()[column.key] ?? column.width;
    return typeof width === 'number' ? `${width} px` : 'Tự co giãn';
  }

  private setColumnWidth(key: string, width: number): void {
    const next = Math.min(
      DATA_TABLE_RESIZE_MAX,
      Math.max(DATA_TABLE_RESIZE_MIN, Math.round(width)),
    );
    this.resizedWidths.update((cur) => ({ ...cur, [key]: next }));
  }

  protected onResizeStart(event: PointerEvent, key: string): void {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget as HTMLElement;
    const th = handle.closest('th');
    if (!th) return;
    const startWidth = th.getBoundingClientRect().width;
    const startX = event.clientX;
    const direction = getComputedStyle(th).direction === 'rtl' ? -1 : 1;
    // Giữ con trỏ: kéo ra ngoài cửa sổ rồi thả vẫn nhận `pointerup`.
    handle.setPointerCapture?.(event.pointerId);
    let moved = false;
    const onMove = (e: PointerEvent) => {
      const delta = (e.clientX - startX) * direction;
      // Dưới 3px coi là bấm: bấm đúp để về mặc định không bị chốt bề rộng.
      if (!moved && Math.abs(delta) < 3) return;
      if (!moved) {
        moved = true;
        this.freezeWidths(th);
        this.resizingKey.set(key);
      }
      this.setColumnWidth(key, startWidth + delta);
    };
    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onEnd);
      handle.removeEventListener('pointercancel', onEnd);
      this.resizingKey.set(null);
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onEnd);
    handle.addEventListener('pointercancel', onEnd);
  }

  /** ←/→ đổi 16px mỗi lần. */
  protected onResizeKey(event: KeyboardEvent, key: string): void {
    const step = { ArrowLeft: -16, ArrowRight: 16 }[event.key];
    const th = (event.currentTarget as HTMLElement).closest('th');
    if (!step || !th) return;
    event.preventDefault();
    const width = th.getBoundingClientRect().width;
    this.freezeWidths(th);
    this.setColumnWidth(key, width + step * (getComputedStyle(th).direction === 'rtl' ? -1 : 1));
  }

  protected onResizeReset(event: Event, key: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.resizedWidths.update((cur) => {
      const next = { ...cur };
      delete next[key];
      return next;
    });
  }

  /** Theo dõi `(pointer: coarse)`; không có `matchMedia` (SSR, jsdom cũ) thì coi là có chuột. */
  private watchCoarsePointer(): void {
    const query = coarsePointerQuery();
    if (!query) return;
    this.coarsePointer.set(!!query.matches);
    const onChange = (event: MediaQueryListEvent) => this.coarsePointer.set(event.matches);
    if (typeof query.addEventListener !== 'function') return;
    query.addEventListener('change', onChange);
    this.destroyRef.onDestroy(() => query.removeEventListener('change', onChange));
  }

  /**
   * Input bắt buộc (`columns`) đã có. App đọc `totalCount()` / `filterCount()`
   * qua template ref ở chỗ ĐỨNG TRƯỚC thẻ bảng (ô tìm, "1–20 / 300" phía trên
   * bảng) thì Angular tính binding đó TRƯỚC khi gán input cho bảng — đọc
   * `columns()` lúc ấy ném NG0950 (đo ở trang docs, ví dụ client). Trước khi
   * sẵn sàng, phần tính phía máy coi như chưa có (`totalCount` = `rows.length`).
   */
  private readonly inputsReady = signal(false);

  /**
   * Effect kẹp trang tạo ở đây chứ không trong constructor: nó đọc kết quả lọc
   * (cần `columns`, input bắt buộc) — trong constructor nó có thể chạy trước
   * khi input về và ném NG0950.
   */
  ngOnInit(): void {
    this.inputsReady.set(true);
    this.initPrefs();
    // Client: trang vượt số trang sau lọc (xoá dòng, đổi cỡ trang, app đặt
    // pageIndex lớn) → kẹp về trang cuối hợp lệ và báo ra model. Bỏ qua khi
    // đang tải: dữ liệu chưa về, kẹp lúc đó làm mất trang app khôi phục từ URL.
    effect(
      () => {
        if (this.mode() !== 'client' || !this.paginated() || this.loading()) return;
        const pageIndex = this.pageIndex();
        const pageCount = this.clientPageCount();
        if (pageIndex <= pageCount && pageIndex >= 1) return;
        untracked(() =>
          this.changePage(Math.min(Math.max(1, pageIndex), pageCount), this.pageSize()),
        );
      },
      { injector: this.injector },
    );
  }

  // ---- Chế độ xem ----

  /**
   * Thứ đang vẽ: khối đã đo và hẹp hơn `cardBreakpoint` → `'card'` (bảng
   * nhiều cột không đọc được trên điện thoại, kể cả khi đã tự ẩn cột); ngoài
   * ra là `view`, nhưng `view` không thuộc `allowedViews` → `'table'`. Chưa
   * đo được (SSR, jsdom) thì theo `view`.
   */
  readonly effectiveView = computed<DataTableView>(() => {
    const width = this.containerWidth();
    if (width > 0 && width < this.cardBreakpoint()) return 'card';
    const view = this.view();
    return (this.allowedViews() ?? []).includes(view) ? view : DEFAULT_VIEW;
  });

  /** Đang vẽ thẻ (`card` / `grid`): không `<table>`, không chọn nhiều. */
  protected readonly isCardView = computed(() => {
    const view = this.effectiveView();
    return view === 'card' || view === 'grid';
  });

  /**
   * View `'compact'` luôn gọn hơn view `'table'` một bậc: app đã đặt sẵn
   * `density="compact"` thì hạ tiếp xuống hàng 32px, nếu không hai chế độ vẽ
   * y hệt nhau. Màn cảm ứng giữ nguyên vùng chạm nên hàng vẫn cao theo nút.
   */
  private readonly dense = computed(
    () => this.effectiveView() === 'compact' && this.density() === 'compact',
  );

  /** View `'compact'` = bảng mật độ gọn, model `density` giữ nguyên. */
  private readonly effectiveDensity = computed<DataTableDensity>(() =>
    this.effectiveView() === 'compact' ? 'compact' : (this.density() ?? DEFAULT_DENSITY),
  );

  // ---- Tuỳ chọn đã lưu (storageKey) ----

  private prefsStorage: Storage | null = null;
  /**
   * Chuỗi JSON của bộ tuỳ chọn ĐÃ khớp với bộ nhớ (vừa đọc, vừa ghi hoặc vừa
   * khôi phục). Effect ghi bỏ qua khi giá trị hiện tại trùng nó — nhờ vậy lần
   * chạy đầu (giá trị app truyền vào / vừa đọc ra) và `resetPrefs()` không ghi
   * lại khoá vừa xoá.
   */
  private prefsBaseline: string | null = null;
  /**
   * Giá trị app truyền vào lúc khởi tạo, chụp TRƯỚC khi áp tuỳ chọn đã lưu —
   * `resetPrefs()` và đổi `storageKey` sang khoá chưa lưu gì trả về đây, không
   * về mặc định của kit (app đặt `view="card"` thì "Khôi phục" phải ra thẻ).
   */
  private initialPrefs: DataTableUserPrefs = {
    hiddenColumns: null,
    view: DEFAULT_VIEW,
    density: DEFAULT_DENSITY,
  };

  private currentPrefs(): DataTableStoredPrefs {
    const hiddenColumns = this.hiddenColumns();
    return {
      ...(hiddenColumns ? { hiddenColumns: [...hiddenColumns] } : {}),
      view: this.view(),
      density: this.density(),
      ...(Object.keys(this.resizedWidths()).length ? { columnWidths: this.resizedWidths() } : {}),
    };
  }

  /**
   * Chụp giá trị ban đầu, đọc tuỳ chọn của khoá hiện tại (đồng bộ, để lượt vẽ
   * đầu đã đúng view), rồi theo dõi: đổi `storageKey` (kể cả `null` → có khoá
   * khi app biết khoá muộn) thì đọc khoá mới; ngoài ra mỗi lần đổi thì ghi.
   */
  private initPrefs(): void {
    const hiddenColumns = this.hiddenColumns();
    this.initialPrefs = {
      hiddenColumns: hiddenColumns ? [...hiddenColumns] : null,
      view: this.view() ?? DEFAULT_VIEW,
      density: this.density() ?? DEFAULT_DENSITY,
    };
    let appliedKey = this.storageKey() || null;
    if (appliedKey) this.loadPrefs(appliedKey, false);

    effect(
      () => {
        if (this.resizingKey()) return;
        const key = this.storageKey() || null;
        const prefs = this.currentPrefs();
        untracked(() => {
          if (key !== appliedKey) {
            appliedKey = key;
            // Lượt đổi khoá chỉ ĐỌC: giá trị đang hiện thuộc khoá cũ, ghi lúc
            // này là đè tuỳ chọn của khoá mới bằng của bảng khác.
            if (key) this.loadPrefs(key, true);
            else this.prefsBaseline = null;
            return;
          }
          const text = JSON.stringify(prefs);
          if (!key || text === this.prefsBaseline) return;
          this.prefsBaseline = text;
          writePrefs(this.prefsStorage, key, prefs);
        });
      },
      { injector: this.injector },
    );
  }

  /**
   * Đọc tuỳ chọn của `key` rồi áp. `fromInitial`: khoá đổi sau khởi tạo —
   * phần khoá mới không lưu thì về giá trị ban đầu của app, không giữ của khoá
   * cũ (hai danh sách khác nhau dùng chung một bảng).
   */
  private loadPrefs(key: string, fromInitial: boolean): void {
    this.prefsStorage ??= resolvePrefsStorage();
    const stored = readPrefs(this.prefsStorage, key, { allowedViews: this.allowedViews() ?? [] });
    if (fromInitial) this.applyPrefs(this.initialPrefs);
    if (stored?.hiddenColumns) this.hiddenColumns.set(stored.hiddenColumns);
    if (stored?.view) this.view.set(stored.view);
    if (stored?.density) this.density.set(stored.density);
    if (stored?.columnWidths) this.resizedWidths.set(stored.columnWidths);
    this.prefsBaseline = JSON.stringify(this.currentPrefs());
  }

  private applyPrefs(prefs: DataTableUserPrefs): void {
    this.hiddenColumns.set(prefs.hiddenColumns ? [...prefs.hiddenColumns] : null);
    this.view.set(prefs.view);
    this.density.set(prefs.density);
    this.resizedWidths.set({});
  }

  /**
   * Xoá tuỳ chọn đã lưu và về giá trị app truyền lúc khởi tạo (`view`,
   * `density`, `hiddenColumns` — `null` thì cột theo `defaultHidden`).
   */
  resetPrefs(): void {
    const storageKey = this.storageKey();
    if (storageKey) clearPrefs(this.prefsStorage ?? resolvePrefsStorage(), storageKey);
    this.applyPrefs(this.initialPrefs);
    this.prefsBaseline = JSON.stringify(this.currentPrefs());
  }

  // ---- Cột ----

  private readonly fixedExtra = computed(
    () =>
      (this.showIndex() ? DATA_TABLE_INDEX_WIDTH : 0) +
      (this.selectable() ? DATA_TABLE_SELECT_WIDTH : 0) +
      (this.rowMenu() ? DATA_TABLE_MENU_WIDTH : 0),
  );

  private readonly userColumns = computed(() =>
    resolveUserColumns(this.columns(), this.hiddenColumns()),
  );

  protected readonly layout = computed(() =>
    computeColumnLayout(
      this.userColumns(),
      this.containerWidth(),
      this.fixedExtra(),
      this.columnsResizable() ? this.resizedWidths() : {},
    ),
  );

  /** Cột đang vẽ (sau khi trừ cột người dùng tắt và cột tự ẩn). */
  readonly visibleColumns = computed(() => this.layout().visible, {
    // Đổi bề rộng khối mà vẫn đúng các cột đó thì không dựng lại ô/tiêu đề.
    equal: (a, b) => a.length === b.length && a.every((c, i) => c === b[i]),
  });
  /** Cột bị tự ẩn vì khối hẹp. */
  readonly autoHiddenColumns = computed(() => this.layout().autoHidden);

  /** Số cột của bảng, kể cả cột hệ thống — cho `colspan`. */
  protected readonly columnCount = computed(
    () =>
      this.visibleColumns().length +
      (this.showIndex() ? 1 : 0) +
      (this.selectable() ? 1 : 0) +
      (this.rowMenu() ? 1 : 0),
  );

  // ---- Client: tìm / lọc / sắp / cắt trang ----

  // Ba tầng computed để đổi trang KHÔNG tính lại tìm/lọc/sắp. Đo 5.000 dòng
  // × 4 cột (node, Mac, 08/12/2026): gộp một computed thì mỗi lần bấm trang
  // ~10–12 ms; tách tầng thì đổi trang chỉ cắt mảng (~0 ms), gõ thêm ký tự
  // ~1,8–2 ms nhờ cache, lần tìm đầu (cache trống) ~15–17 ms.
  // Mode `server` không tính gì (`null`).

  /**
   * Chuỗi tìm đã chuẩn hoá của từng dòng (khoá theo object dòng): gõ thêm một
   * ký tự không chuẩn hoá lại 5.000 dòng. Bỏ cache khi `columns` đổi (cột
   * tìm được khác) và khi `rows` đổi tham chiếu — app sửa thẳng object rồi
   * `set([...rows])` vẫn ra chữ mới.
   */
  private readonly clientSearchCache = computed(() => {
    this.rows();
    this.columns();
    return new WeakMap<object, string>();
  });

  /** Client: dòng sau tìm + lọc (thứ tự gốc). */
  private readonly clientFiltered = computed<T[] | null>(() => {
    if (this.mode() !== 'client' || !this.inputsReady()) return null;
    return filterRows(
      this.rows() ?? [],
      this.columns(),
      this.search() ?? '',
      this.filters() ?? {},
      this.clientSearchCache(),
    );
  });

  /** Client: `clientFiltered` đã sắp. */
  private readonly clientSorted = computed<T[] | null>(() => {
    const filtered = this.clientFiltered();
    return filtered && sortBy(filtered, this.columns(), this.sort());
  });

  /**
   * Client: trang đang vẽ, cắt theo `pageIndex` đã kẹp — trang hiện đúng
   * ngay lượt vẽ này, effect kẹp chỉ báo số mới ra model.
   */
  private readonly clientPage = computed(() => {
    const sorted = this.clientSorted();
    if (!sorted) return null;
    if (!this.paginated()) return { rows: sorted, pageCount: 1, pageIndex: 1 };
    const pageSize = this.pageSize();
    const pageCount = pageCountOf(sorted.length, pageSize);
    const pageIndex = Math.min(Math.max(1, Math.floor(this.pageIndex()) || 1), pageCount);
    return { rows: paginate(sorted, pageIndex, pageSize), pageCount, pageIndex };
  });

  /**
   * Mọi dòng khớp điều kiện, chưa cắt trang. Client: sau tìm + lọc + sắp.
   * Server: `rows` (bảng không tự lọc).
   */
  readonly matchingRows = computed<T[]>(() => this.clientSorted() ?? this.rows() ?? []);

  private readonly clientPageCount = computed(
    () => this.clientPage()?.pageCount ?? pageCountOf(this.totalCount(), this.pageSize()),
  );

  /** Dòng đang vẽ: client = trang sau lọc + sắp (hoặc hết nếu `paginated=false`); server = `rows`. */
  protected readonly displayRows = computed<T[]>(
    () => this.clientPage()?.rows ?? this.rows() ?? [],
  );

  /** `pageIndex` đang dùng để vẽ (client: đã kẹp vào số trang sau lọc). */
  private readonly effectivePageIndex = computed(
    () => this.clientPage()?.pageIndex ?? Math.max(1, this.pageIndex()),
  );

  /** Server: `total ?? rows.length`. Client: số dòng sau tìm + lọc. */
  readonly totalCount = computed(() => {
    const sorted = this.clientSorted();
    return sorted ? sorted.length : (this.total() ?? this.rows().length);
  });

  /**
   * Số cột đang lọc (mảng không rỗng). KHÔNG tính `search` — từ khoá có ô
   * riêng, con số này là huy hiệu của nút "Lọc".
   */
  readonly filterCount = computed(
    () => Object.values(this.filters() ?? {}).filter((values) => values?.length > 0).length,
  );

  protected readonly indexWidth = DATA_TABLE_INDEX_WIDTH;
  protected readonly selectWidth = DATA_TABLE_SELECT_WIDTH;
  protected readonly menuWidth = DATA_TABLE_MENU_WIDTH;

  protected readonly cellPadding = computed(() =>
    this.dense() ? DENSE_PADDING : (CELL_PADDING[this.effectiveDensity()] ?? CELL_PADDING.default),
  );

  protected readonly headerCells = computed<HeaderCellView<T>[]>(() => {
    const sort = this.sort();
    const widths = this.layout().widths;
    const templates = new Map(this.headerTemplates().map((t) => [t.key(), t.template]));
    const filterTemplates = new Map(this.filterTemplates().map((t) => [t.key(), t.template]));
    const filters = this.filters() ?? {};
    const options = this.filterOptions();
    const compact = this.effectiveDensity() === 'compact';
    const tone = this.headerTone();
    const headerPadding = compact ? 'px-3 py-2' : 'px-4 py-3';

    return this.visibleColumns().map((column) => {
      const align = column.align ?? 'start';
      const sortable = !!column.sortKey;
      const direction = sortable && sort && sort.key === column.sortKey ? sort.direction : null;
      const thClass = [
        'sticky z-raised align-middle',
        tone.bg,
        tone.text,
        'shadow-[inset_0_-1px_0_var(--color-default)]',
        headerPadding,
        ALIGN_TEXT[align],
        column.headerClass ?? '',
      ].join(' ');
      const buttonClass = [
        '-mx-1.5 -my-1 inline-flex max-w-full cursor-pointer items-center gap-1 rounded-sm px-1.5 py-1',
        tone.button,
        'transition-colors hover:bg-neutral-quaternary/50 hover:text-heading',
        // Cùng vòng focus với dòng: outline 2px màu brand (≥ 3:1 trên nền tiêu
        // đề). `ring-brand-subtle` cũ chỉ đạt ~1,36:1.
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        ALIGN_FLEX[align],
        direction ? 'text-heading' : '',
      ].join(' ');
      return {
        column,
        width: widths[column.key] ?? null,
        thClass: [
          thClass,
          this.columnsResizable() ? 'select-none' : '',
          this.cellBorder() ? 'border-e border-default-subtle last:border-e-0' : '',
        ].join(' '),
        buttonClass,
        sortable,
        direction,
        ariaSort: sortable
          ? direction === 'asc'
            ? 'ascending'
            : direction === 'desc'
              ? 'descending'
              : 'none'
          : null,
        icon:
          direction === 'asc'
            ? 'data_table_sort_asc'
            : direction === 'desc'
              ? 'data_table_sort_desc'
              : 'data_table_sort',
        iconClass: direction ? 'text-fg-brand' : 'text-fg-disabled',
        template: templates.get(column.key) ?? null,
        filterTemplate: filterTemplates.get(column.key) ?? null,
        filterValues: filters[column.key] ?? EMPTY_VALUES,
        filterOptions: options.get(column.key) ?? EMPTY_VALUES,
      };
    });
  });

  /** Hàng [nhãn][phễu] trong `th`: nhãn co lại (cắt chữ), nút phễu giữ nguyên cỡ. */
  protected headerFilterRowClass(cell: HeaderCellView<T>): string {
    return `flex min-w-0 items-center gap-0.5 ${ALIGN_FLEX[cell.column.align ?? 'start']}`;
  }

  /**
   * Client: giá trị khác nhau của từng cột CÓ template lọc, tính trên TOÀN BỘ
   * `rows` (không phải dòng sau lọc — chọn "10A1" không được làm mất "10A2"
   * khỏi danh sách). Server: rỗng.
   */
  private readonly filterOptions = computed(() => {
    const map = new Map<string, readonly unknown[]>();
    if (this.mode() !== 'client') return map;
    const keys = new Set(this.filterTemplates().map((t) => t.key()));
    if (!keys.size) return map;
    const rows = this.rows() ?? [];
    for (const column of this.columns()) {
      if (keys.has(column.key)) map.set(column.key, distinctColumnValues(rows, column));
    }
    return map;
  });

  /** Ghi giá trị lọc của MỘT cột (mảng rỗng = xoá khoá). */
  setFilterValues(key: string, values: readonly unknown[]): void {
    const next: DataTableFilters = { ...(this.filters() ?? {}) };
    if (values.length) next[key] = [...values];
    else delete next[key];
    this.filters.set(next);
  }

  /** "Ẩn cột" trong bảng nổi lọc: tiêu đề vừa bấm biến mất — tiêu điểm về tiêu đề đầu bảng. */
  protected hideColumnFromHeader(key: string): void {
    this.toggleColumn(key);
    afterNextRender(
      () => {
        this.box()
          ?.nativeElement.querySelector<HTMLElement>(
            'thead button, thead [tabindex]:not([tabindex="-1"])',
          )
          ?.focus();
      },
      { injector: this.injector },
    );
  }

  /**
   * `top` của ô tiêu đề dính. Có `height`: dính đầu khung cuộn (0). Không
   * `height`: dính theo trang, chừa thanh đầu trang cố định của app qua
   * `--ol-data-table-sticky-top`. Gắn bằng `style` chứ không bằng lớp
   * Tailwind: app dùng thư viện không phải quét mã nguồn thư viện mới có lớp.
   */
  protected readonly stickyTop = computed(() =>
    this.resolvedHeight() != null || this.measuredHorizontalScroll()
      ? '0px'
      : 'var(--ol-data-table-sticky-top, 0px)',
  );

  /**
   * Đã đo và bảng rộng hơn khối → khung bật `overflow-x: auto`, mà một trục
   * `auto` kéo trục kia thành `auto` theo CSS: khung thành khung cuộn, `thead`
   * dính theo KHUNG chứ không theo trang. Khi đó `top` phải là 0 — để biến
   * `--ol-data-table-sticky-top` thì `thead` tụt xuống đè dòng đầu đúng bằng
   * chừng ấy px. Đo /data-table 375px (sửa 2b): `th` top 616 trong khi dòng
   * đầu top 599 — đè 57px, chặn luôn ô chọn của dòng đầu.
   */
  private readonly measuredHorizontalScroll = computed(() => {
    const width = this.containerWidth();
    return width > 0 && this.layout().minWidth > width;
  });

  protected readonly indexHeaderClass = computed(() =>
    [
      'sticky z-raised px-2 text-center align-middle',
      this.headerTone().bg,
      this.headerTone().text,
      'shadow-[inset_0_-1px_0_var(--color-default)]',
      this.effectiveDensity() === 'compact' ? 'py-2' : 'py-3',
    ].join(' '),
  );

  protected readonly bodyCells = computed<BodyCellView<T>[]>(() => {
    const padding = this.cellPadding();
    const inline = CELL_INLINE[this.effectiveDensity()] ?? CELL_INLINE.default;
    const truncateAll = this.cellOverflow() === 'truncate';
    const wrapAll = this.cellOverflow() === 'wrap-all';
    const templates = new Map(this.cellTemplates().map((t) => [t.key(), t.template]));
    const bordered = this.cellBorder();
    return this.visibleColumns().map((column) => {
      const clamp2 = !wrapAll && column.maxLines === 2;
      const truncate = wrapAll
        ? false
        : column.maxLines === 1
          ? true
          : column.wrap == null
            ? truncateAll
            : !column.wrap;
      return {
        column,
        truncate: truncate || clamp2,
        tdClass: [
          'align-middle text-body',
          wrapAll ? WRAP_TRUNCATED : '',
          clamp2 ? 'break-words' : truncate ? 'truncate' : 'break-words',
          bordered ? 'border-e border-default-subtle last:border-e-0' : '',
          inline,
          padding,
          ALIGN_TEXT[column.align ?? 'start'],
          column.cellClass ?? '',
        ].join(' '),
        skeletonAlign: ALIGN_FLEX[column.align ?? 'start'],
        template: templates.get(column.key) ?? null,
      };
    });
  });

  protected readonly indexCellClass = computed(
    () =>
      `px-2 text-center align-middle tabular-nums text-body-subtle ${this.effectiveDensity() === 'compact' ? 'text-[0.8125rem] leading-5' : 'text-sm'} ${this.cellPadding()}`,
  );

  // ---- Dòng ----

  protected readonly rowViews = computed<RowView<T>[]>(() => {
    const rows = this.displayRows();
    const keyOf = this.keyResolver();
    const active = this.activeKey();
    const offset =
      this.indexOffset() ??
      (this.paginated() || this.mode() !== 'client'
        ? (this.effectivePageIndex() - 1) * this.pageSize()
        : 0);
    // Giá trị của MỌI cột người dùng bật (không chỉ cột đang vẽ): thẻ hiện cả
    // cột bị tự ẩn vì khối hẹp. Theo `userColumns` nên đổi bề rộng khối không
    // tính lại dòng.
    const columns = this.userColumns();
    const labelColumn = columns[0] ?? null;
    const rowLabel = this.rowLabel();
    const rowMenu = this.rowMenu();
    const rowSelectable = this.rowSelectable();
    return rows.map((row, index) => {
      const own = keyOf(row);
      const allowed = rowSelectable?.(row) ?? true;
      const key = own ?? `__index_${index}`;
      const values: Record<string, unknown> = {};
      for (const column of columns) values[column.key] = columnValue(row, column);
      const number = offset + index + 1;
      const labelValue = rowLabel?.(row) || (labelColumn ? columnValue(row, labelColumn) : null);
      return {
        row,
        key,
        missingKey: own === null,
        selectLocked: own === null || allowed !== true,
        lockReason: typeof allowed === 'string' ? allowed : '',
        keyString: String(key),
        label: this.isBlank(labelValue) ? `dòng ${number}` : String(labelValue),
        hasMenu: !!rowMenu && rowMenu(row).length > 0,
        index,
        number,
        active: active != null && String(active) === String(key),
        values,
      };
    });
  });

  /**
   * Khoá RIÊNG của dòng, `null` khi thiếu. Nơi vẽ dòng rơi về `__index_<i>`
   * (`track` trùng khoá làm Angular báo lỗi và dựng lại sai dòng); nơi chọn
   * bỏ qua dòng `null` — khoá theo vị trí trùng giữa các trang, chọn dòng 1
   * trang 1 sẽ thành chọn luôn dòng 1 mọi trang.
   */
  private readonly keyResolver = computed(() => {
    const rowKey = this.rowKey();
    return (row: T): DataTableRowKey | null => {
      const value =
        typeof rowKey === 'function'
          ? (rowKey(row) as unknown)
          : (row as Record<string, unknown> | null)?.[rowKey];
      return typeof value === 'string' || typeof value === 'number' ? value : null;
    };
  });

  protected readonly rowClass = computed(() =>
    [
      this.rowsInteractive()
        ? 'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand'
        : '',
      this.striped() ? 'even:bg-neutral-secondary-soft' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected readonly stickyMenuHeaderClass = computed(() =>
    this.stickyActions()
      ? `${this.systemHeaderClass()} sticky end-0 z-sticky shadow-[-4px_0_8px_-4px_rgb(15_23_42/0.08)]`
      : this.systemHeaderClass(),
  );

  protected readonly stickyMenuCellClass = computed(() =>
    this.stickyActions()
      ? `${this.menuCellClass} sticky end-0 z-raised bg-neutral-primary shadow-[-4px_0_8px_-4px_rgb(15_23_42/0.08)]`
      : this.menuCellClass,
  );

  /**
   * Dòng đang xem hoặc đã chọn: nền `bg-brand-softer` (màu "Đã chọn" của
   * `ol-table-row`) có `!` để thắng nền mặc định (`bg-neutral-primary`) mà
   * `ol-table-row` tự gắn — thứ tự lớp trong CSS không quyết định được bên
   * nào thắng. Trạng thái chọn cho trình đọc màn hình nằm ở ô chọn, không ở
   * dòng (`aria-selected` chỉ có nghĩa trong `grid`).
   */
  protected rowClassOf(view: RowView<T>, selected: boolean): string {
    const base = this.rowClass();
    return view.active || selected ? `${base} bg-brand-softer!`.trim() : base;
  }

  // ---- Thẻ ----

  /**
   * Cột người dùng bật, chia theo `column.card` (mặc định `'meta'`, `'hide'`
   * bỏ). Theo `userColumns` chứ không `visibleColumns`: tự ẩn cột là chuyện bề
   * rộng CỘT của bảng, thẻ không có cột nên vẫn hiện đủ.
   */
  private readonly cardColumns = computed(() => {
    const templates = new Map(this.cellTemplates().map((t) => [t.key(), t.template]));
    const groups: Record<Exclude<DataTableCardRole, 'hide'>, BodyCellView<T>[]> = {
      title: [],
      subtitle: [],
      badge: [],
      meta: [],
    };
    for (const column of this.userColumns()) {
      const role = column.card ?? 'meta';
      if (role === 'hide') continue;
      (groups[role] ?? groups.meta).push({
        column,
        truncate: false,
        tdClass: '',
        skeletonAlign: '',
        template: templates.get(column.key) ?? null,
      });
    }
    return groups;
  });

  /** Dòng ở dạng thẻ — chỉ tính khi đang vẽ thẻ. Ô rỗng không template (trừ tiêu đề) bị bỏ; huy hiệu có `value()` rỗng cũng bỏ. */
  protected readonly cardViews = computed<CardView<T>[]>(() => {
    if (!this.isCardView()) return [];
    const groups = this.cardColumns();
    const buttonSize = this.bulkButtonSize();
    return this.rowViews().map((view) => {
      const cells = (list: BodyCellView<T>[], keepBlank = false) =>
        list
          .map((cell) => ({
            column: cell.column,
            template: cell.template,
            value: view.values[cell.column.key],
          }))
          // Ô có template luôn lên thẻ: template tự dựng nội dung (huy hiệu
          // từ cột khác, nút…) dù giá trị thô của cột rỗng hay không có.
          .filter((cell) => keepBlank || !!cell.template || !this.isCardBlank(cell.value));
      return {
        view,
        title: cells(groups.title, true),
        subtitle: cells(groups.subtitle),
        // Huy hiệu không kèm tên cột nên "-" đứng một mình là vô nghĩa. Chỉ xét
        // cột khai `value()`: không khai thì template có thể vẽ từ cột khác.
        badges: cells(groups.badge).filter(
          (cell) => !cell.column.value || !this.isCardBlank(cell.value),
        ),
        meta: cells(groups.meta),
        actions: { $implicit: view.row, buttonSize },
      };
    });
  });

  /** Ô rỗng trên thẻ: null/undefined, chuỗi chỉ có khoảng trắng hoặc gạch "-", "–", "—". */
  protected isCardBlank(value: unknown): boolean {
    if (value == null) return true;
    return typeof value === 'string' && CARD_BLANK_TEXT.has(value.trim());
  }

  /** Danh sách thẻ: 1 cột (`card`) hoặc lưới tự chia cột ≥ 260px (`grid`, hẹp hơn thì 1 cột vừa khối). */
  protected readonly cardListClass = computed(() =>
    [
      'gap-3 bg-neutral-secondary-soft p-3',
      this.effectiveView() === 'grid'
        ? // `min(260px,100%)`: khối hẹp hơn 260px (popup, cột phụ) không tràn ngang.
          'grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))]'
        : 'flex flex-col',
    ].join(' '),
  );

  /**
   * Vỏ `ol-card`: khối (thẻ tuỳ biến là `inline` mặc định), `group` để thao
   * tác nhanh hiện khi rê chuột/focus, vòng focus cùng kiểu dòng bảng.
   */
  protected readonly cardClass = computed(() =>
    [
      // `h-full` + khung trong `h-full`: thẻ trong một hàng lưới cao bằng nhau.
      'group block h-full min-w-0 rounded-md [&>div]:h-full',
      this.rowsInteractive()
        ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
        : '',
    ].join(' '),
  );

  /** "⋯" trên thẻ: luôn 44×44 (thẻ là dạng của màn cảm ứng). */
  protected readonly cardMenuButtonClass = [
    '-me-2 -mt-2 inline-flex size-11 shrink-0 items-center justify-center rounded-base',
    'text-body-subtle transition-colors hover:bg-neutral-quaternary/60 hover:text-heading',
    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
    'aria-expanded:bg-neutral-quaternary/60 aria-expanded:text-heading',
  ].join(' ');

  /**
   * Thao tác nhanh. Màn cảm ứng (`hover: none`): luôn hiện, nằm cuối thẻ.
   * Máy có chuột: nổi ở góc dưới thẻ, chỉ hiện khi rê chuột lên thẻ hoặc
   * tiêu điểm nằm trong thẻ — KHÔNG giữ chỗ trong thẻ (chụp 375px trên máy có
   * chuột: chỗ trống ~60px cuối mỗi thẻ) và không bấm trúng lúc đang ẩn.
   */
  protected readonly cardActionsClass = [
    'flex flex-wrap items-center gap-2 transition-opacity',
    '[@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:absolute',
    '[@media(hover:hover)]:end-3 [@media(hover:hover)]:bottom-3 [@media(hover:hover)]:z-raised',
    '[@media(hover:hover)]:max-w-[calc(100%-1.5rem)] [@media(hover:hover)]:justify-end',
    '[@media(hover:hover)]:rounded-base [@media(hover:hover)]:bg-neutral-primary',
    '[@media(hover:hover)]:p-1 [@media(hover:hover)]:shadow-md [@media(hover:hover)]:opacity-0',
    'group-hover:pointer-events-auto group-hover:opacity-100',
    'group-focus-within:pointer-events-auto group-focus-within:opacity-100',
  ].join(' ');

  /** Thẻ xương: giữ số thẻ đang có, trong khoảng 3–5. */
  protected readonly skeletonCards = computed(() => {
    const count = this.displayRows().length || this.pageSize();
    const safe = Math.min(
      Math.max(MIN_SKELETON_CARDS, Math.floor(Number(count)) || MIN_SKELETON_CARDS),
      MAX_SKELETON_CARDS,
    );
    return Array.from({ length: safe }, (_, i) => i);
  });

  // ---- Chọn nhiều ----

  /** Dòng của khoá đã chọn, ghi lúc dòng còn trong `rows` (xem effect trong constructor). */
  private readonly rowCache = new Map<string, T>();
  /** `rowCache` là Map thường: bump số này để `selectedRows` tính lại. */
  private readonly rowCacheVersion = signal(0);

  private readonly selectedKeySet = computed(() => new Set(this.selectedKeys().map(String)));

  private readonly currentRowsByKey = computed(() => {
    const keyOf = this.keyResolver();
    const map = new Map<string, T>();
    for (const row of this.rows() ?? []) {
      const key = keyOf(row);
      if (key !== null) map.set(String(key), row);
    }
    return map;
  });

  /** Các dòng đã chọn, theo thứ tự chọn; khoá không còn tìm được dòng thì bỏ qua. */
  readonly selectedRows = computed<T[]>(() => {
    this.rowCacheVersion();
    const current = this.currentRowsByKey();
    const rows: T[] = [];
    for (const key of this.selectedKeys()) {
      const id = String(key);
      const row = current.has(id) ? current.get(id) : this.rowCache.get(id);
      if (row !== undefined) rows.push(row as T);
    }
    return rows;
  });

  protected readonly selectedCount = computed(() => this.selectedKeySet().size);

  /**
   * Đang có dòng chọn: bấm dòng = chọn/bỏ dòng đó, không mở dòng; và hiện
   * thanh hàng loạt. Thẻ tắt `cardSelectable` thì lựa chọn vẫn giữ trong model,
   * về bảng hiện lại.
   */
  protected readonly selectionActive = computed(
    () =>
      this.selectedCount() > 0 && (this.isCardView() ? this.cardsSelectable() : this.selectable()),
  );

  /** Thẻ có ô chọn. */
  protected readonly cardsSelectable = computed(() => this.selectable() && this.cardSelectable());

  /** Dòng bấm được (có focus, con trỏ tay): có người nghe `rowClick` hoặc đang chọn. */
  protected readonly rowsInteractive = computed(() => this.clickable() || this.selectionActive());

  /** Đang chờ `fetchAll()` của "Chọn tất cả N". */
  readonly selectingAll = signal(false);
  /** Đang chờ `fetchAll()` của xuất phạm vi `'all'`. */
  readonly exporting = signal(false);

  protected isSelected(view: RowView<T>): boolean {
    return !view.missingKey && this.selectedKeySet().has(view.keyString);
  }

  /** Dòng của trang chọn được (có khoá riêng, không bị khóa), mỗi khoá một lần. */
  protected readonly selectablePageViews = computed(() => {
    const seen = new Set<string>();
    return this.rowViews().filter((v) => {
      if (v.selectLocked || seen.has(v.keyString)) return false;
      seen.add(v.keyString);
      return true;
    });
  });

  /** Trạng thái ô "Chọn cả trang". */
  protected readonly pageSelection = computed<'none' | 'some' | 'all'>(() => {
    const views = this.selectablePageViews();
    if (!views.length) return 'none';
    const selected = this.selectedKeySet();
    const count = views.filter((v) => selected.has(v.keyString)).length;
    if (count === 0) return 'none';
    return count === views.length ? 'all' : 'some';
  });

  /**
   * "Chọn tất cả N": còn dòng khớp điều kiện chưa chọn và có cách lấy hết.
   * Client không `fetchAll`: xét đúng dòng sau lọc — lựa chọn giữ qua lọc nên
   * so số đã chọn với N là sai (chọn 3 dòng rồi lọc còn 2 thì 3 ≥ 2 nhưng
   * vẫn có thể còn dòng chưa chọn).
   */
  protected readonly canSelectAllMatching = computed(() => {
    if (this.mode() === 'client' && this.fetchAll() == null) {
      const keyOf = this.keyResolver();
      const selected = this.selectedKeySet();
      const rowSelectable = this.rowSelectable();
      return this.matchingRows().some((row) => {
        const key = keyOf(row);
        if (key === null || selected.has(String(key))) return false;
        return (rowSelectable?.(row) ?? true) === true;
      });
    }
    const fetchAll = this.fetchAll();
    const reached = this.fetchedAll();
    // `fetchAll` có trần thì bấm lại cũng chỉ được chừng đó dòng.
    if (reached?.fetchAll === fetchAll && this.selectedCount() >= reached.count) return false;
    return this.selectedCount() < this.totalCount() && fetchAll != null;
  });

  protected readonly selectedCountLabel = computed(() => formatCount(this.selectedCount()));
  protected readonly totalCountLabel = computed(() => formatCount(this.totalCount()));

  protected readonly bulkContext = computed<DataTableBulkActionsContext<T>>(() => ({
    $implicit: this.selectedRows(),
    keys: this.selectedKeys(),
    count: this.selectedCount(),
    buttonSize: this.bulkButtonSize(),
  }));

  protected setRowSelected(view: RowView<T>, selected: boolean): void {
    if (view.selectLocked) return;
    const keys = this.selectedKeys();
    const has = this.selectedKeySet().has(view.keyString);
    if (selected === has) return;
    if (selected) {
      this.rowCache.set(view.keyString, view.row);
      this.commitSelection([...keys, view.key]);
    } else {
      this.commitSelection(keys.filter((k) => String(k) !== view.keyString));
    }
  }

  protected toggleRowSelection(view: RowView<T>): void {
    this.setRowSelected(view, !this.isSelected(view));
  }

  /** Bấm vùng ô chọn ngoài nhãn của checkbox: cũng là chọn/bỏ (vùng chạm cả ô). */
  protected onSelectCellClick(event: MouseEvent, view: RowView<T>): void {
    const target = event.target as Element | null;
    if (target?.closest?.('label, input')) return;
    this.toggleRowSelection(view);
  }

  /** Ô "Chọn cả trang": chọn mọi dòng của trang, hoặc bỏ chọn chúng. */
  protected setPageSelected(selected: boolean): void {
    // Đã khử trùng: hai dòng cùng `rowKey` chỉ thêm khoá một lần.
    const views = this.selectablePageViews();
    const keys = this.selectedKeys();
    const set = this.selectedKeySet();
    if (selected) {
      const added = views.filter((v) => !set.has(v.keyString));
      if (!added.length) return;
      for (const v of added) this.rowCache.set(v.keyString, v.row);
      this.commitSelection([...keys, ...added.map((v) => v.key)]);
    } else {
      const page = new Set(views.map((v) => v.keyString));
      const next = keys.filter((k) => !page.has(String(k)));
      if (next.length === keys.length) return;
      this.commitSelection(next);
    }
  }

  /** Bỏ chọn mọi dòng (mọi trang). */
  clearSelection(): void {
    this.selectionGeneration++;
    if (!this.selectedKeys().length) return;
    this.commitSelection([]);
  }

  /**
   * Chọn MỌI dòng khớp điều kiện (không chỉ trang này): `fetchAll()` nếu có,
   * mode `client` thì dòng sau tìm + lọc. Lựa chọn MỚI thay lựa chọn cũ (kể
   * cả dòng đã chọn mà nay bị lọc mất) — "Đã chọn N" khớp đúng số N vừa bấm.
   * Lỗi: giữ nguyên lựa chọn, báo qua vùng live và trả Promise bị từ chối để
   * app hiện thông báo riêng.
   *
   * Đang chạy mà gọi lại → trả chính Promise đang chạy (không gọi `fetchAll`
   * lần hai). Trong lúc chờ mà lựa chọn đổi, `rows` / `fetchAll` / `search` /
   * `filters` đổi hoặc bảng bị huỷ → bỏ kết quả: không đổi chọn, không phát.
   * Dòng không lấy được khoá từ `rowKey` bị bỏ qua.
   */
  selectAllMatching(): Promise<void> {
    if (this.pendingSelectAll) return this.pendingSelectAll;
    const run = this.runSelectAll().finally(() => {
      this.pendingSelectAll = null;
      this.selectingAll.set(false);
    });
    this.pendingSelectAll = run;
    return run;
  }

  /** Lần "Chọn tất cả N" gần nhất lấy được bao nhiêu dòng, từ `fetchAll` nào. */
  private readonly fetchedAll = signal<{ fetchAll: unknown; count: number } | null>(null);

  private async runSelectAll(): Promise<void> {
    this.selectingAll.set(true);
    const generation = this.selectionGeneration;
    const rowsBefore = this.rows();
    const fetchAllBefore = this.fetchAll();
    let rows: T[];
    try {
      rows = await this.loadAllRows();
    } catch (error) {
      if (!this.destroyed) this.announce('Không chọn được tất cả. Vui lòng thử lại.');
      throw error;
    }
    if (
      this.destroyed ||
      generation !== this.selectionGeneration ||
      rowsBefore !== this.rows() ||
      fetchAllBefore !== this.fetchAll()
    ) {
      return;
    }
    const keyOf = this.keyResolver();
    const rowSelectable = this.rowSelectable();
    const keys: DataTableRowKey[] = [];
    const seen = new Set<string>();
    for (const row of rows) {
      const key = keyOf(row);
      if (key === null || (rowSelectable?.(row) ?? true) !== true) continue;
      const id = String(key);
      if (seen.has(id)) continue;
      seen.add(id);
      this.rowCache.set(id, row);
      keys.push(key);
    }
    this.fetchedAll.set({ fetchAll: fetchAllBefore, count: keys.length });
    this.commitSelection(keys);
  }

  /** Nút "Chọn tất cả N" của thanh: lỗi đã báo qua vùng live, không để lọt thành lỗi chưa bắt. */
  protected onSelectAllClick(): void {
    this.selectAllMatching().catch(() => undefined);
  }

  /** Ghi lựa chọn của NGƯỜI DÙNG: khử trùng theo `String(key)` (khoá 1 và "1" là một). */
  private commitSelection(keys: DataTableRowKey[]): void {
    this.selectionGeneration++;
    const seen = new Set<string>();
    const unique = keys.filter((key) => {
      const id = String(key);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    this.selectedKeys.set(unique);
    this.rowCacheVersion.update((v) => v + 1);
    this.selectionChange.emit(this.selectedRows());
    this.announce(
      unique.length ? `Đã chọn ${formatCount(unique.length)} dòng` : 'Đã bỏ chọn tất cả dòng',
    );
  }

  /**
   * Toàn bộ dòng khớp điều kiện: `fetchAll()` → mode `client` thì dòng sau
   * lọc → mode `server` không có `fetchAll` thì không lấy được.
   */
  private async loadAllRows(): Promise<T[]> {
    const fetchAll = this.fetchAll();
    if (fetchAll) return [...((await fetchAll()) ?? [])];
    if (this.mode() === 'client') return [...this.matchingRows()];
    throw new Error('ol-data-table: mode "server" cần `fetchAll` để lấy toàn bộ dòng.');
  }

  // ---- Xuất ----

  /**
   * Cột xuất: cột NGƯỜI DÙNG đang bật (kể cả cột tự ẩn vì khối hẹp — file
   * xuất không phụ thuộc bề rộng màn), bỏ cột hệ thống (chọn, STT, "⋯").
   */
  private readonly exportColumns = computed(() => this.userColumns());

  /**
   * Gom dữ liệu xuất rồi phát `exportRequest` — bảng không tự ghi file (không
   * kéo thư viện xlsx vào gói). `'page'`: dòng đang hiện; `'selected'`: dòng đã
   * chọn mà bảng CÓ dữ liệu (đã từng thấy trong `rows`, hoặc lấy qua "Chọn tất
   * cả N") — khoá app tự đặt mà chưa từng thấy dòng thì không xuất được;
   * `'all'`: `fetchAll()` (mode `client`: mọi dòng). `fetchAll` lỗi thì không
   * phát, báo qua vùng live và trả Promise bị từ chối.
   *
   * `'all'` đang chạy mà gọi lại → trả chính Promise đang chạy (một lần phát).
   * Bảng bị huỷ trong lúc chờ → không phát.
   */
  requestExport(scope: DataTableExportScope): Promise<void> {
    if (scope !== 'all') {
      const rows = scope === 'page' ? this.rowViews().map((v) => v.row) : this.selectedRows();
      this.emitExport(scope, rows);
      return Promise.resolve();
    }
    if (this.pendingExportAll) return this.pendingExportAll;
    this.exporting.set(true);
    // Chụp cột lúc bấm: app đổi cột trong lúc chờ thì dòng cũ không ghép vào cột mới.
    const columns = this.exportColumns();
    const source = this.exportSource();
    const run = this.loadAllRows()
      .then(
        (rows) => {
          if (this.destroyed) return;
          const now = this.exportSource();
          if (source.some((value, i) => value !== now[i])) {
            this.announce('Bộ lọc đã đổi nên chưa xuất. Hãy xuất lại.');
            this.exportCancel.emit();
            return;
          }
          this.emitExport('all', rows, columns);
        },
        (error: unknown) => {
          if (!this.destroyed) this.announce('Không xuất được dữ liệu. Vui lòng thử lại.');
          throw error;
        },
      )
      .finally(() => {
        this.pendingExportAll = null;
        this.exporting.set(false);
      });
    this.pendingExportAll = run;
    return run;
  }

  /** Thứ quyết định `'all'` gồm dòng nào: đổi trong lúc chờ thì kết quả đã cũ. */
  private exportSource(): readonly unknown[] {
    return [this.fetchAll(), this.search(), this.filters()];
  }

  private emitExport(scope: DataTableExportScope, rows: T[], columns = this.exportColumns()): void {
    const { headers, values } = buildExportTable(rows, columns);
    this.exportRequest.emit({ scope, rows, headers, values });
  }

  // ---- Menu dòng ----

  protected readonly menuState = signal<RowMenuState<T> | null>(null);
  protected readonly menuOpenKey = computed(() => this.menuState()?.key ?? null);
  protected readonly menuPanelId = computed(() => this.rowMenuComponent()?.menuId ?? null);
  protected readonly menuAriaLabel = computed(() => {
    const state = this.menuState();
    if (!state) return 'Thao tác';
    const view = this.rowViews().find((v) => v.keyString === state.key);
    return view ? `Thao tác cho ${view.label}` : 'Thao tác';
  });

  /**
   * Mở menu của `row` tại `anchor` (phần tử hoặc điểm trên cửa sổ). `row`
   * không cần nằm trong trang (vd thẻ ở view khác). `rowMenu` rỗng → không mở.
   * `autoFocus: true` (mở bằng bàn phím) → tiêu điểm vào mục đầu không khoá.
   */
  openRowMenu(row: T, anchor: DataTableMenuAnchor, options?: { autoFocus?: boolean }): void {
    const view = this.rowViews().find((v) => v.row === row);
    this.openMenu(row, view?.keyString ?? null, anchor, {
      opener: anchor instanceof HTMLElement ? anchor : null,
      autoFocus: options?.autoFocus ?? false,
      returnFocus: anchor instanceof HTMLElement ? anchor : null,
    });
  }

  closeRowMenu(): void {
    this.menuState.set(null);
  }

  private openMenu(
    row: T,
    key: string | null,
    anchor: DataTableMenuAnchor,
    options: Pick<RowMenuState<T>, 'opener' | 'autoFocus' | 'returnFocus'>,
  ): void {
    const items = this.rowMenu()?.(row) ?? [];
    if (!items.length) {
      this.menuState.set(null);
      return;
    }
    this.menuState.set({ row, key, items, anchor, ...options });
  }

  private menuButtonOf(rowElement: Element | null): HTMLElement | null {
    return rowElement?.querySelector<HTMLElement>('[data-ol-data-table-menu-button]') ?? null;
  }

  /**
   * Nút "⋯". Click do bàn phím (Enter/Space → `detail === 0`) thì đưa tiêu
   * điểm vào mục đầu; click chuột thì không cướp tiêu điểm. Bấm lại nút của
   * dòng đang mở = đóng.
   */
  protected onMenuButtonClick(event: MouseEvent, view: RowView<T>): void {
    const button = event.currentTarget as HTMLElement;
    if (this.menuOpenKey() === view.keyString && this.menuState()?.opener === button) {
      this.menuState.set(null);
      return;
    }
    this.openMenu(view.row, view.keyString, button, {
      opener: button,
      autoFocus: event.detail === 0,
      returnFocus: button,
    });
  }

  /** ↓ trên nút "⋯" cũng mở và vào mục đầu (WAI-ARIA menu button). */
  protected onMenuButtonKeydown(event: KeyboardEvent, view: RowView<T>): void {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    const button = event.currentTarget as HTMLElement;
    this.openMenu(view.row, view.keyString, button, {
      opener: button,
      autoFocus: true,
      returnFocus: button,
    });
  }

  /**
   * Chuột phải trên dòng có menu: chặn menu trình duyệt, mở menu dòng tại
   * con trỏ. Dòng không có menu, hoặc chuột phải lên liên kết / ô nhập trong
   * ô → để menu trình duyệt.
   */
  protected onRowContextMenu(event: MouseEvent, view: RowView<T>): void {
    if (!view.hasMenu) return;
    const target = event.target as Element | null;
    const rowElement = event.currentTarget as HTMLElement;
    if (target?.closest?.(NATIVE_CONTEXT_MENU_SELECTOR)) return;
    event.preventDefault();
    if (event.button !== 2) {
      // `contextmenu` do phím (Shift+F10 / phím Menu) — keydown đã mở menu
      // rồi thì bỏ qua, không mở lần hai ở toạ độ phím.
      if (this.menuOpenKey() === view.keyString) return;
      this.openMenuFromKeyboard(rowElement, view);
      return;
    }
    this.openMenu(
      view.row,
      view.keyString,
      { x: event.clientX, y: event.clientY },
      {
        opener: null,
        autoFocus: false,
        returnFocus: this.menuButtonOf(rowElement) ?? rowElement,
      },
    );
  }

  private openMenuFromKeyboard(rowElement: HTMLElement, view: RowView<T>): void {
    const button = this.menuButtonOf(rowElement);
    const rect = rowElement.getBoundingClientRect();
    this.openMenu(view.row, view.keyString, button ?? { x: rect.left + 40, y: rect.bottom }, {
      opener: button,
      autoFocus: true,
      returnFocus: rowElement,
    });
  }

  protected onMenuItemSelect(item: DataTableMenuItem): void {
    const state = this.menuState();
    if (!state) return;
    // Đóng + trả tiêu điểm TRƯỚC khi phát: app mở hộp thoại trong handler thì
    // hộp thoại giành tiêu điểm sau, không bị bảng giật lại.
    this.closeMenuAndRestoreFocus(state, true);
    this.menuSelect.emit({ item, row: state.row });
  }

  protected onMenuCloseRequest(event: DataTableRowMenuCloseEvent): void {
    const state = this.menuState();
    if (!state) return;
    const focusInMenu = !!this.focusedElement()?.closest('[data-ol-data-table-row-menu]');
    switch (event.reason) {
      case 'escape':
        this.closeMenuAndRestoreFocus(state, true);
        break;
      case 'tab': {
        this.closeMenuAndRestoreFocus(state, true);
        // Đi tiếp NHƯ THỂ menu chưa mở: phần tử kế (hoặc trước) chỗ mở menu.
        // Panel treo cuối `<body>` nên Tab mặc định sẽ rơi xuống cuối trang.
        const from = state.returnFocus;
        if (from) this.focusSibling(from, event.shiftKey ? -1 : 1, this.menuPanel());
        break;
      }
      case 'outside':
        // Bấm ngoài: tiêu điểm đã đi theo cú bấm, không kéo về.
        this.closeMenuAndRestoreFocus(state, false);
        break;
      case 'scroll':
      case 'resize':
        // Cuộn / đổi cỡ khi tiêu điểm đang trong menu: trả về, đừng để rơi
        // xuống `<body>`.
        this.closeMenuAndRestoreFocus(state, focusInMenu);
        break;
    }
  }

  private closeMenuAndRestoreFocus(state: RowMenuState<T>, restore: boolean): void {
    this.menuState.set(null);
    if (restore && state.returnFocus?.isConnected) state.returnFocus.focus({ preventScroll: true });
  }

  private focusedElement(): Element | null {
    return this.box()?.nativeElement.ownerDocument.activeElement ?? null;
  }

  /** Panel menu dòng của CHÍNH bảng này (còn trong DOM tới lượt CD sau khi đóng). */
  private menuPanel(): HTMLElement | null {
    const id = this.menuPanelId();
    const hostDocument = this.box()?.nativeElement.ownerDocument;
    return id && hostDocument ? hostDocument.getElementById(id) : null;
  }

  /**
   * Chỉ loại panel menu của chính bảng — KHÔNG loại cả `.ol-overlay-container`:
   * bảng nằm trong `ol-popover` / `ol-dropdown` / ngăn kéo cũng treo ở đó, loại
   * hết thì không tìm thấy `from` và Tab bị nuốt.
   */
  private focusSibling(from: HTMLElement, step: 1 | -1, exclude: HTMLElement | null): void {
    const hostDocument = from.ownerDocument;
    const all = [...hostDocument.body.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)].filter(
      (el) =>
        !(exclude && exclude.contains(el)) &&
        !el.closest('[hidden], [aria-hidden="true"]') &&
        !(el as HTMLButtonElement).disabled,
    );
    const index = all.indexOf(from);
    if (index === -1) return;
    all[index + step]?.focus();
  }

  // ---- Lớp cột hệ thống ----

  /** Khối hẹp (cảm ứng): ô chọn / "⋯" / nút thanh hàng loạt ≥ 44px. */
  protected readonly touchTargets = computed(() => {
    const width = this.containerWidth();
    return width > 0 && width < TOUCH_TARGET_BELOW;
  });

  protected readonly systemHeaderClass = computed(() =>
    [
      // Không đệm dọc: ô chọn đã cao 36/44px, thêm đệm thì hàng tiêu đề cao
      // hơn các tiêu đề chữ (đo 375px: 56px so với 40px).
      'sticky z-raised p-0 text-center align-middle',
      this.headerTone().bg,
      'shadow-[inset_0_-1px_0_var(--color-default)]',
    ].join(' '),
  );

  /**
   * Ô chọn: KHÔNG đệm dọc — nhãn của `ol-checkbox` nở thành vùng chạm vuông
   * 36px (44px trên khối hẹp) chính giữa ô; chiều cao hàng vẫn do ô dữ liệu
   * quyết (40/48/56). Nhãn là thứ bấm được nên cả vùng đó bật/tắt ô.
   */
  protected readonly selectCellClass = 'p-0 text-center align-middle';

  protected readonly checkboxClass = computed(() =>
    [
      'inline-flex align-middle',
      '[&_label]:relative [&_label]:flex [&_label]:items-center [&_label]:justify-center',
      this.touchTargets()
        ? '[&_label]:size-11'
        : this.dense()
          ? '[&_label]:size-7'
          : '[&_label]:size-9',
    ].join(' '),
  );

  /** Ô chọn trên thẻ: vùng chạm 44px, kéo sát góc để tiêu đề không bị đẩy xuống. */
  protected readonly cardCheckboxClass =
    '-ms-3 -mt-3 -me-2 inline-flex shrink-0 [&_label]:flex [&_label]:size-11 [&_label]:items-center [&_label]:justify-center';

  /** Nhãn đọc màn hình của ô chọn, kèm lý do khi bị khóa. */
  protected selectLabel(view: RowView<T>): string {
    return `Chọn dòng ${view.label}${view.lockReason ? `. Không chọn được: ${view.lockReason}` : ''}`;
  }

  protected readonly menuCellClass = 'p-0 pe-1 text-end align-middle';

  protected readonly menuButtonClass = computed(() =>
    [
      'inline-flex items-center justify-center rounded-base text-body-subtle transition-colors',
      'hover:bg-neutral-quaternary/60 hover:text-heading',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
      'aria-expanded:bg-neutral-quaternary/60 aria-expanded:text-heading',
      this.touchTargets() ? 'size-11' : this.dense() ? 'size-7' : 'size-9',
    ].join(' '),
  );

  /**
   * Thanh hàng loạt xếp hai hàng (tóm tắt + ✕ / nút của app): điện thoại, hoặc
   * khối hẹp mà nút phải to cho ngón tay. Khối hẹp dùng chuột (cửa sổ nhỏ, có
   * menu trái) thì nút 36px nằm gọn một hàng.
   */
  private readonly bulkStacked = computed(
    () => this.bulkShortLabel() || (this.touchTargets() && this.coarsePointer()),
  );

  /** Mép dưới của thanh hàng loạt; có `height` thì thanh nằm cuối khung, không cần chừa. */
  protected readonly stickyBottom = computed(() =>
    this.height() ? '0px' : 'var(--ol-data-table-sticky-bottom, 0px)',
  );

  protected readonly bulkBarClass = computed(() =>
    [
      // Dính ĐÁY khung bảng: có `height` thì là phần tử co cố định cuối khung;
      // không `height` thì dính theo trang ở `stickyBottom()` (khung `overflow-clip`
      // không tạo khung cuộn). Không `position: fixed` — thanh không được che
      // nội dung ngoài bảng.
      'sticky z-sticky flex shrink-0 items-center gap-x-3 gap-y-2',
      this.touchTargets() && !this.bulkStacked() ? 'flex-nowrap' : 'flex-wrap',
      'border-t border-default bg-surface-raised px-4 py-2 shadow-top',
    ].join(' '),
  );

  protected readonly bulkSummaryClass = computed(() =>
    !this.touchTargets()
      ? 'flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2'
      : this.bulkStacked()
        ? 'flex w-full min-w-0 items-center gap-2'
        : // Một hàng: ✕ nằm cuối thanh, sau nút của app (`order-last`).
          'contents [&>*]:shrink-0 [&>[data-ol-data-table-clear-selection]]:order-last',
  );

  /**
   * Khối hẹp: nút của app một hàng, nhiều nút thì cuộn ngang TRONG thanh
   * (không làm trang tràn). Trước sửa ở 390px thanh xếp 3 hàng, cao ~1/4 màn.
   */
  protected readonly bulkActionsClass = computed(() =>
    !this.touchTargets()
      ? 'ms-auto flex flex-wrap items-center gap-2'
      : `flex min-w-0 items-center gap-2 overflow-x-auto [&>*]:shrink-0 ${this.bulkStacked() ? 'w-full' : 'flex-1'}`,
  );

  /** Khối rất hẹp: "Chọn tất cả" bỏ số trên chữ hiện (số vẫn có ở chữ `sr-only`). */
  protected readonly bulkShortLabel = computed(() => {
    const width = this.containerWidth();
    return width > 0 && width < BULK_SHORT_LABEL_BELOW;
  });

  /**
   * Thiết bị cảm ứng (`pointer: coarse`): máy tính bảng ngang có khối rộng hơn
   * 768 nhưng vẫn bấm bằng ngón tay — nút thao tác vẫn phải ≥ 44px.
   */
  protected readonly coarsePointer = signal(false);

  /** Nút thao tác nhanh trên thẻ và nút của thanh hàng loạt: lớn chỉ khi bấm bằng ngón tay. */
  protected readonly bulkButtonSize = computed<DataTableBulkButtonSize>(() =>
    this.coarsePointer() ? 'l' : 'sm',
  );

  /** Dòng xương: giữ số dòng đang có (khỏi giật khi chuyển trang), tối đa 10. */
  protected readonly skeletonRows = computed(() => {
    const count = this.displayRows().length || this.pageSize();
    const safe = Math.min(Math.max(1, Math.floor(Number(count)) || 1), MAX_SKELETON_ROWS);
    return Array.from({ length: safe }, (_, i) => i);
  });

  /** Đang tải lại mà vẫn giữ dòng cũ trên màn. */
  protected readonly refreshing = computed(
    () => this.loading() && this.loadingMode() === 'keep' && this.displayRows().length > 0,
  );

  /**
   * Chờ 120ms rồi mới mờ: máy chủ trả nhanh thì dòng đổi thẳng, không chớp.
   * Hết tải thì rõ lại ngay.
   */
  protected readonly refreshClass = computed(() =>
    this.refreshing()
      ? 'pointer-events-none opacity-50 transition-opacity delay-[120ms] duration-150 motion-reduce:transition-none'
      : 'transition-opacity duration-150 motion-reduce:transition-none',
  );

  /** Khung ô chọn khi tải: cùng cỡ vùng bấm của `checkboxClass` nên hàng cao bằng hàng thật. */
  protected readonly skeletonBoxClass = computed(() =>
    this.touchTargets() ? 'size-11' : this.dense() ? 'size-7' : 'size-9',
  );

  /** Bề rộng thanh xương: so le theo dòng và cột để không thành một khối đặc. */
  protected skeletonWidth(row: number, column: number): string {
    return `${[72, 56, 84, 64][(row * 3 + column) % 4]}%`;
  }

  protected readonly state = computed<'loading' | 'error' | 'empty' | 'data'>(() => {
    if (this.loading() && !this.refreshing()) return 'loading';
    if (this.error() != null) return 'error';
    if (!this.displayRows().length) return 'empty';
    return 'data';
  });

  // ---- Khung ----

  /**
   * Bảng rộng hơn khối (hết cột tự ẩn được) → khung cuộn ngang. Chưa đo được
   * thì coi như cần cuộn: an toàn hơn làm tràn trang.
   */
  private readonly needsHorizontalScroll = computed(() => {
    const width = this.containerWidth();
    return width <= 0 || this.layout().minWidth > width;
  });

  /**
   * Có `height`: khung cuộn cả hai chiều, `thead` dính đầu khung.
   * Không `height` và bảng vừa khối: `overflow-x: clip` — KHÔNG tạo khung
   * cuộn nên `thead` dính theo trang. Bảng rộng hơn khối mới bật
   * `overflow-x: auto` (khi đó `thead` chỉ dính trong khung, giới hạn của CSS).
   */
  protected readonly scrollerClass = computed(() => {
    if (this.resolvedHeight() != null) return 'relative min-h-0 flex-1 overflow-auto';
    // Thẻ không bao giờ rộng hơn khối: không cần khung cuộn ngang (trước gói
    // 2d, bảng trên điện thoại hết cột tự ẩn được thì cuộn ngang).
    if (this.isCardView()) return 'relative overflow-x-clip';
    return this.needsHorizontalScroll() ? 'relative overflow-x-auto' : 'relative overflow-x-clip';
  });

  /**
   * `overflow-clip` chứ không `overflow-hidden`: cắt góc bo như nhau nhưng
   * KHÔNG tạo khung cuộn, nên `thead` vẫn dính theo trang khi không có `height`.
   */
  protected readonly boxClass = computed(
    () =>
      // `antialiased`: chữ mịn trên macOS (subpixel làm chữ 13px đậm và nhoè).
      'relative flex w-full min-w-0 flex-col overflow-clip bg-neutral-primary antialiased' +
      (this.bordered() ? ' rounded-base border border-default' : '') +
      (this.resolvedHeight() != null ? '' : ' h-auto'),
  );

  /** Chân phân trang: mật độ gọn bớt đệm (12px ngang, 8px dọc) cho cân thân bảng. */
  protected readonly footerClass = computed(
    () =>
      'flex shrink-0 items-center border-t border-default bg-neutral-primary [&_ol-pagination_div]:flex-wrap ' +
      (this.effectiveDensity() === 'compact' ? 'px-3 py-2' : 'px-4 py-3'),
  );

  protected readonly showFooter = computed(
    () => this.paginated() && this.state() !== 'error' && this.totalCount() > 0,
  );

  /**
   * Dòng "Hiển thị 1 - 20 trong 120 bản ghi" chiếm nguyên một hàng trên khối
   * hẹp (đo 321px: chân cao gấp đôi, khung `height` 330 chỉ còn 3 dòng). Ở đó
   * kiểu `arrows` đã có "1 trên 6" nên bỏ dòng chữ.
   */
  protected readonly showPaginationText = computed(() => {
    const width = this.containerWidth();
    return width <= 0 || width >= COMPACT_PAGINATION_TEXT_BELOW;
  });

  protected readonly paginationType = computed<PaginationType>(() => {
    const width = this.containerWidth();
    return width > 0 && width < COMPACT_PAGINATION_BELOW ? 'arrows' : 'default';
  });

  // ---- Ô ----

  protected isBlank(value: unknown): boolean {
    return value == null || value === '';
  }

  /** Mô tả dùng chung cho mọi nút sắp xếp (`aria-describedby`), một phần tử cho cả bảng. */
  protected readonly sortHintId = `ol-data-table-sort-hint-${nextId++}`;

  protected readonly hasSortable = computed(() => this.headerCells().some((c) => c.sortable));

  /** Thông báo gần nhất cho trình đọc màn hình (số dòng đã chọn, lỗi lấy toàn bộ…). */
  private readonly announcement = signal('');

  private announce(message: string): void {
    this.announcement.set(message);
  }

  /** Chữ của vùng live: luôn có trong DOM, chỉ đổi nội dung để trình đọc màn hình đọc. */
  protected readonly liveMessage = computed(() =>
    this.loading() ? 'Đang tải dữ liệu' : this.announcement(),
  );

  // ---- Hành vi ----

  /** Tăng → giảm → bỏ sắp xếp. Cột khác đang sắp thì bắt đầu lại từ tăng. */
  toggleSort(column: DataTableColumn<T>): void {
    const key = column.sortKey;
    if (!key) return;
    const current = this.sort();
    if (!current || current.key !== key) this.sort.set({ key, direction: 'asc' });
    else if (current.direction === 'asc') this.sort.set({ key, direction: 'desc' });
    else this.sort.set(null);
  }

  /** Bật/tắt một cột (cột `required` không đổi). Ghi tường minh vào `hiddenColumns`. */
  toggleColumn(key: string): void {
    const column = this.columns().find((c) => c.key === key);
    if (!column || column.required) return;
    const hidden = new Set(
      this.hiddenColumns() ??
        this.columns()
          .filter((c) => c.defaultHidden)
          .map((c) => c.key),
    );
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    this.hiddenColumns.set([...hidden]);
  }

  protected onPageIndexChange(pageIndex: number): void {
    this.changePage(pageIndex, this.pageSize());
  }

  /** Đổi cỡ trang luôn về trang 1 (cùng quy ước với `ol-pagination`). */
  protected onPageSizeChange(pageSize: number): void {
    this.changePage(1, pageSize);
  }

  /**
   * `ol-pagination` đổi cỡ trang phát HAI lần (`pageSizeChange` rồi
   * `pageChange(1)`); bỏ lần không đổi gì để `pageChange` chỉ ra một lần.
   */
  private changePage(pageIndex: number, pageSize: number): void {
    if (pageIndex === this.pageIndex() && pageSize === this.pageSize()) return;
    this.pageIndex.set(pageIndex);
    this.pageSize.set(pageSize);
    this.pageChange.emit({ pageIndex, pageSize });
  }

  protected onRowClick(event: MouseEvent, view: RowView<T>): void {
    if (!this.rowsInteractive()) return;
    const rowElement = event.currentTarget as Element | null;
    const target = event.target as Element | null;
    const interactive = target?.closest?.(INTERACTIVE_SELECTOR);
    // Chính dòng khớp `[tabindex]` — chỉ phần tử nằm TRONG dòng mới tính.
    if (interactive && interactive !== rowElement && rowElement?.contains(interactive)) return;
    if (rowElement && this.isSelectingTextIn(rowElement)) return;
    // Đang chọn nhiều: bấm dòng là chọn/bỏ dòng đó (như ds-admin), không mở dòng.
    if (this.selectionActive()) {
      this.toggleRowSelection(view);
      return;
    }
    if (this.clickable()) this.rowClick.emit({ row: view.row, index: view.index, event });
  }

  /** Người dùng vừa bôi chọn chữ trong dòng (để sao chép) — không phải "mở dòng". */
  private isSelectingTextIn(rowElement: Element): boolean {
    const selection = rowElement.ownerDocument?.defaultView?.getSelection?.();
    if (!selection || selection.isCollapsed || !selection.toString()) return false;
    const { anchorNode, focusNode } = selection;
    return (
      (!!anchorNode && rowElement.contains(anchorNode)) ||
      (!!focusNode && rowElement.contains(focusNode))
    );
  }

  protected onRowKeydown(event: KeyboardEvent, view: RowView<T>): void {
    // Phím bấm trên nút/ô nhập TRONG dòng là của phần tử đó.
    if (event.target !== event.currentTarget) return;
    if ((event.key === 'F10' && event.shiftKey) || event.key === 'ContextMenu') {
      if (!view.hasMenu) return;
      event.preventDefault();
      this.openMenuFromKeyboard(event.currentTarget as HTMLElement, view);
      return;
    }
    if (!this.rowsInteractive()) return;
    if (event.key === 'Enter' || event.key === ' ') {
      // Space mặc định cuộn trang.
      event.preventDefault();
      if (this.selectionActive()) {
        this.toggleRowSelection(view);
        return;
      }
      if (this.clickable()) this.rowClick.emit({ row: view.row, index: view.index, event });
    }
  }
}
