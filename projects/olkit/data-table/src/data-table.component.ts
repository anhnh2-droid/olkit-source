import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  type OutputRefSubscription,
  type TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlButton } from '@edmicro/olkit/button';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlPagination, type PaginationType } from '@edmicro/olkit/pagination';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlTableRow } from '@edmicro/olkit/table';

import {
  DATA_TABLE_INDEX_WIDTH,
  computeColumnLayout,
  resolveUserColumns,
} from './data-table-layout';
import {
  OlDataTableCell,
  OlDataTableEmpty,
  OlDataTableError,
  OlDataTableHeader,
  type DataTableCellContext,
  type DataTableHeaderContext,
} from './data-table-templates';
import type {
  DataTableColumn,
  DataTableDensity,
  DataTableMode,
  DataTablePageEvent,
  DataTableRowClickEvent,
  DataTableRowKey,
  DataTableSort,
  DataTableSortDirection,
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

const ALIGN_TEXT = { start: 'text-start', center: 'text-center', end: 'text-end' } as const;
const ALIGN_FLEX = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
} as const;

let nextId = 0;

/** Số dòng xương tối đa khi đang tải — đủ lấp khung, không dựng cả trang 100 dòng. */
const MAX_SKELETON_ROWS = 10;

/** Khối hẹp hơn mức này thì phân trang chỉ còn hai mũi tên + "x trên y". */
const COMPACT_PAGINATION_BELOW = 640;
/** Khối hẹp hơn mức này thì bỏ dòng "Hiển thị x - y trong z". */
const COMPACT_PAGINATION_TEXT_BELOW = 480;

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
}

interface BodyCellView<T> {
  column: DataTableColumn<T>;
  tdClass: string;
  template: TemplateRef<DataTableCellContext> | null;
}

interface RowView<T> {
  row: T;
  key: DataTableRowKey;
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
 * Gói 2a: chỉ chạy nhánh `mode="server"` (bảng không tự lọc/sắp/cắt trang).
 */
@Component({
  selector: 'ol-data-table',
  standalone: true,
  imports: [NgTemplateOutlet, OlIcon, OlButton, OlEmpty, OlPagination, OlSkeleton, OlTableRow],
  templateUrl: './data-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full min-w-0',
    '[attr.data-mode]': 'mode()',
  },
  providers: [
    provideOlIcons({
      data_table_sort:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M8 9.5 12 5.5l4 4M8 14.5l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      data_table_sort_asc:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M12 19V5m0 0-6 6m6-6 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      data_table_sort_desc:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M12 5v14m0 0 6-6m-6 6-6-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    }),
  ],
})
export class OlDataTable<T = any> {
  private readonly destroyRef: DestroyRef;

  // ---- Dữ liệu ----
  readonly columns = input.required<DataTableColumn<T>[]>();
  readonly rows = input<T[]>([]);
  readonly rowKey = input<string | ((row: T) => DataTableRowKey)>('id');
  /** Gói 2a chỉ chạy `server`: dòng truyền vào là đúng một trang. */
  readonly mode = input<DataTableMode>('server');
  /** Tổng bản ghi phía máy chủ; `null` = số dòng đang có. */
  readonly total = input<number | null>(null);

  // ---- Phân trang ----
  /** 1-based như `ol-pagination`. */
  readonly pageIndex = model<number>(1);
  readonly pageSize = model<number>(20);
  readonly pageSizeOptions = input<number[]>([20, 50, 100]);
  /** `false` = không có chân trang. */
  readonly paginated = input<boolean>(true);

  // ---- Sắp xếp / cột ----
  /** Bấm tiêu đề cột có `sortKey`: tăng → giảm → bỏ. Server: chỉ đổi giá trị này. */
  readonly sort = model<DataTableSort | null>(null);
  /** `null` = theo `defaultHidden`. Cột `required` không bao giờ ẩn. */
  readonly hiddenColumns = model<string[] | null>(null);

  // ---- Trạng thái ----
  readonly loading = input<boolean>(false);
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
   * `ol-data-table { --ol-data-table-sticky-top: 64px; }`.
   */
  readonly height = input<number | null>(null);
  readonly density = model<DataTableDensity>('default');
  readonly emptyTitle = input<string>('Không có dữ liệu');
  readonly emptyDescription = input<string>('');
  readonly ariaLabel = input<string>('Bảng dữ liệu');

  // ---- Sự kiện ----
  readonly rowClick = output<DataTableRowClickEvent<T>>();
  readonly pageChange = output<DataTablePageEvent>();
  readonly retry = output<void>();

  // ---- Template tuỳ biến ----
  private readonly cellTemplates = contentChildren(OlDataTableCell);
  private readonly headerTemplates = contentChildren(OlDataTableHeader);
  protected readonly emptyTemplate = contentChild(OlDataTableEmpty);
  protected readonly errorTemplate = contentChild(OlDataTableError);

  private readonly box = viewChild<ElementRef<HTMLElement>>('box');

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

    afterNextRender(() => {
      const Observer = globalThis.ResizeObserver;
      const element = this.box()?.nativeElement;
      if (!Observer || !element) return;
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

  // ---- Cột ----

  private readonly fixedExtra = computed(() => (this.showIndex() ? DATA_TABLE_INDEX_WIDTH : 0));

  private readonly userColumns = computed(() =>
    resolveUserColumns(this.columns(), this.hiddenColumns()),
  );

  protected readonly layout = computed(() =>
    computeColumnLayout(this.userColumns(), this.containerWidth(), this.fixedExtra()),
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
    () => this.visibleColumns().length + (this.showIndex() ? 1 : 0),
  );

  readonly totalCount = computed(() => this.total() ?? this.rows().length);

  protected readonly indexWidth = DATA_TABLE_INDEX_WIDTH;

  protected readonly cellPadding = computed(
    () => CELL_PADDING[this.density()] ?? CELL_PADDING.default,
  );

  protected readonly headerCells = computed<HeaderCellView<T>[]>(() => {
    const sort = this.sort();
    const widths = this.layout().widths;
    const templates = new Map(this.headerTemplates().map((t) => [t.key(), t.template]));
    const headerPadding = this.density() === 'compact' ? 'py-2' : 'py-3';

    return this.visibleColumns().map((column) => {
      const align = column.align ?? 'start';
      const sortable = !!column.sortKey;
      const direction = sortable && sort && sort.key === column.sortKey ? sort.direction : null;
      const thClass = [
        'sticky z-raised bg-brand-softer px-4 align-middle',
        'text-xs font-semibold uppercase tracking-wide text-body',
        'shadow-[inset_0_-1px_0_var(--color-default)]',
        headerPadding,
        ALIGN_TEXT[align],
        column.headerClass ?? '',
      ].join(' ');
      const buttonClass = [
        '-mx-1 inline-flex max-w-full cursor-pointer items-center gap-1 rounded-xs px-1',
        'font-semibold uppercase tracking-wide transition-colors hover:text-heading',
        // Cùng vòng focus với dòng: outline 2px màu brand (≥ 3:1 trên nền tiêu
        // đề). `ring-brand-subtle` cũ chỉ đạt ~1,36:1.
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        ALIGN_FLEX[align],
        direction ? 'text-heading' : '',
      ].join(' ');
      return {
        column,
        width: widths[column.key] ?? null,
        thClass,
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
      };
    });
  });

  /**
   * `top` của ô tiêu đề dính. Có `height`: dính đầu khung cuộn (0). Không
   * `height`: dính theo trang, chừa thanh đầu trang cố định của app qua
   * `--ol-data-table-sticky-top`. Gắn bằng `style` chứ không bằng lớp
   * Tailwind: app dùng thư viện không phải quét mã nguồn thư viện mới có lớp.
   */
  protected readonly stickyTop = computed(() =>
    this.height() != null ? '0px' : 'var(--ol-data-table-sticky-top, 0px)',
  );

  protected readonly indexHeaderClass = computed(() =>
    [
      'sticky z-raised bg-brand-softer px-2 text-center align-middle',
      'text-xs font-semibold uppercase tracking-wide text-body',
      'shadow-[inset_0_-1px_0_var(--color-default)]',
      this.density() === 'compact' ? 'py-2' : 'py-3',
    ].join(' '),
  );

  protected readonly bodyCells = computed<BodyCellView<T>[]>(() => {
    const padding = this.cellPadding();
    const templates = new Map(this.cellTemplates().map((t) => [t.key(), t.template]));
    return this.visibleColumns().map((column) => ({
      column,
      tdClass: [
        'px-4 align-middle text-sm text-body break-words',
        padding,
        ALIGN_TEXT[column.align ?? 'start'],
        column.cellClass ?? '',
      ].join(' '),
      template: templates.get(column.key) ?? null,
    }));
  });

  protected readonly indexCellClass = computed(
    () =>
      `px-2 text-center align-middle text-sm tabular-nums text-body-subtle ${this.cellPadding()}`,
  );

  // ---- Dòng ----

  protected readonly rowViews = computed<RowView<T>[]>(() => {
    const rows = this.rows() ?? [];
    const keyOf = this.keyResolver();
    const active = this.activeKey();
    const offset = this.indexOffset() ?? (Math.max(1, this.pageIndex()) - 1) * this.pageSize();
    const columns = this.visibleColumns();
    return rows.map((row, index) => {
      const key = keyOf(row, index);
      const values: Record<string, unknown> = {};
      for (const column of columns) values[column.key] = this.cellValue(row, column);
      return {
        row,
        key,
        index,
        number: offset + index + 1,
        active: active != null && String(active) === String(key),
        values,
      };
    });
  });

  private readonly keyResolver = computed(() => {
    const rowKey = this.rowKey();
    if (typeof rowKey === 'function') return (row: T) => rowKey(row);
    return (row: T, index: number) => {
      const value = (row as Record<string, unknown> | null)?.[rowKey];
      // Thiếu khoá thì rơi về vị trí: `track` trùng khoá làm Angular báo lỗi
      // và dựng lại sai dòng.
      return typeof value === 'string' || typeof value === 'number' ? value : `__index_${index}`;
    };
  });

  protected readonly rowClass = computed(() =>
    this.clickable()
      ? 'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand'
      : '',
  );

  /**
   * Dòng đang xem: nền `bg-brand-softer` có `!` để thắng nền mặc định
   * (`bg-neutral-primary`) mà `ol-table-row` tự gắn — thứ tự lớp trong CSS
   * không quyết định được bên nào thắng.
   */
  protected rowClassOf(view: RowView<T>): string {
    const base = this.rowClass();
    return view.active ? `${base} bg-brand-softer!`.trim() : base;
  }

  /** Dòng xương: giữ số dòng đang có (khỏi giật khi chuyển trang), tối đa 10. */
  protected readonly skeletonRows = computed(() => {
    const count = this.rows()?.length || this.pageSize();
    const safe = Math.min(Math.max(1, Math.floor(Number(count)) || 1), MAX_SKELETON_ROWS);
    return Array.from({ length: safe }, (_, i) => i);
  });

  protected readonly state = computed<'loading' | 'error' | 'empty' | 'data'>(() => {
    if (this.loading()) return 'loading';
    if (this.error() != null) return 'error';
    if (!this.rows()?.length) return 'empty';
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
    if (this.height() != null) return 'relative min-h-0 flex-1 overflow-auto';
    return this.needsHorizontalScroll() ? 'relative overflow-x-auto' : 'relative overflow-x-clip';
  });

  /**
   * `overflow-clip` chứ không `overflow-hidden`: cắt góc bo như nhau nhưng
   * KHÔNG tạo khung cuộn, nên `thead` vẫn dính theo trang khi không có `height`.
   */
  protected readonly boxClass = computed(
    () =>
      'flex w-full min-w-0 flex-col overflow-clip rounded-base border border-default bg-neutral-primary' +
      (this.height() != null ? '' : ' h-auto'),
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

  protected cellValue(row: T, column: DataTableColumn<T>): unknown {
    if (column.value) return column.value(row);
    return (row as Record<string, unknown> | null)?.[column.key];
  }

  protected isBlank(value: unknown): boolean {
    return value == null || value === '';
  }

  /** Mô tả dùng chung cho mọi nút sắp xếp (`aria-describedby`), một phần tử cho cả bảng. */
  protected readonly sortHintId = `ol-data-table-sort-hint-${nextId++}`;

  protected readonly hasSortable = computed(() => this.headerCells().some((c) => c.sortable));

  /** Chữ của vùng live: luôn có trong DOM, chỉ đổi nội dung để trình đọc màn hình đọc. */
  protected readonly liveMessage = computed(() =>
    this.state() === 'loading' ? 'Đang tải dữ liệu' : '',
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
    if (!this.clickable()) return;
    const rowElement = event.currentTarget as Element | null;
    const target = event.target as Element | null;
    const interactive = target?.closest?.(INTERACTIVE_SELECTOR);
    // Chính dòng khớp `[tabindex]` — chỉ phần tử nằm TRONG dòng mới tính.
    if (interactive && interactive !== rowElement && rowElement?.contains(interactive)) return;
    if (rowElement && this.isSelectingTextIn(rowElement)) return;
    this.rowClick.emit({ row: view.row, index: view.index, event });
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
    if (!this.clickable()) return;
    // Phím bấm trên nút/ô nhập TRONG dòng là của phần tử đó.
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      // Space mặc định cuộn trang.
      event.preventDefault();
      this.rowClick.emit({ row: view.row, index: view.index, event });
    }
  }
}
