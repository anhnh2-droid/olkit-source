import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { OlBadge, type BadgeColor } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import {
  OL_DATA_TABLE_TEMPLATES,
  OlDataTable,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableExportEvent,
  type DataTableMenuItem,
  type DataTableMenuSelectEvent,
  type DataTablePageEvent,
  type DataTableRowClickEvent,
  type DataTableRowKey,
  type DataTableSort,
} from '@edmicro/olkit/data-table';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import {
  DocApiEvent,
  DocApiMethod,
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

export type StudentStatus = 'active' | 'paused' | 'graduated';

export interface StudentRecord {
  id: number;
  code: string;
  name: string;
  className: string;
  birthday: string;
  email: string;
  phone: string | null;
  score: number;
  status: StudentStatus;
  note: string;
}

const FAMILY = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô'];
const MIDDLE = ['Văn', 'Thị', 'Minh', 'Ngọc', 'Hoàng', 'Thu', 'Đức', 'Gia'];
const GIVEN = [
  'An',
  'Bình',
  'Chi',
  'Dũng',
  'Giang',
  'Hà',
  'Khánh',
  'Linh',
  'Nam',
  'Phương',
  'Quân',
  'Trang',
];
const STATUSES: StudentStatus[] = ['active', 'active', 'active', 'paused', 'graduated'];

/**
 * 120 học sinh sinh TẤT ĐỊNH (không `Math.random`): e2e đếm và so được, ảnh
 * chụp giữa các lần chạy không đổi.
 */
function buildStudents(count: number): StudentRecord[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const name = `${FAMILY[i % FAMILY.length]} ${MIDDLE[(i * 3) % MIDDLE.length]} ${GIVEN[(i * 7) % GIVEN.length]}`;
    const day = ((i * 5) % 28) + 1;
    const month = ((i * 7) % 12) + 1;
    return {
      id: n,
      code: `HS${String(n).padStart(4, '0')}`,
      name,
      className: `${10 + (i % 3)}A${(i % 4) + 1}`,
      birthday: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/2009`,
      email: `hs${String(n).padStart(4, '0')}@thpt-demo.edu.vn`,
      phone: i % 6 === 2 ? null : `09${String(10000000 + ((i * 7919) % 89999999)).slice(0, 8)}`,
      score: Math.round((5 + ((i * 37) % 50) / 10) * 10) / 10,
      status: STATUSES[i % STATUSES.length],
      note: i % 4 === 0 ? 'Đội tuyển Toán' : '',
    };
  });
}

const STATUS_LABEL: Record<StudentStatus, string> = {
  active: 'Đang học',
  paused: 'Bảo lưu',
  graduated: 'Đã tốt nghiệp',
};

const STATUS_COLOR: Record<StudentStatus, BadgeColor> = {
  active: 'success',
  paused: 'warning',
  graduated: 'gray',
};

type DemoState = 'data' | 'loading' | 'empty' | 'error';

@Component({
  selector: 'app-data-table-doc',
  standalone: true,
  imports: [
    OlDataTable,
    ...OL_DATA_TABLE_TEMPLATES,
    OlBadge,
    OlButton,
    OlSegmented,
    DocApiTableComponent,
    DocExampleComponent,
  ],
  templateUrl: './data-table-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Thanh đầu trang của docs app dính `top-0`, cao `h-14 md:h-16` + viền 1px
    // → tiêu đề bảng dính ngay dưới thanh: 57px / 65px.
    class: 'block [--ol-data-table-sticky-top:57px] md:[--ol-data-table-sticky-top:65px]',
  },
})
export class DataTableDocComponent {
  private readonly destroyRef: DestroyRef;
  private loadTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef = inject(DestroyRef);
    this.destroyRef.onDestroy(() => {
      if (this.loadTimer) clearTimeout(this.loadTimer);
      for (const timer of this.fetchTimers) clearTimeout(timer);
    });
  }

  private readonly fetchTimers = new Set<ReturnType<typeof setTimeout>>();

  private readonly allStudents = buildStudents(120);

  readonly columns: DataTableColumn<StudentRecord>[] = [
    { key: 'name', label: 'Họ tên', required: true, sortKey: 'name' },
    { key: 'code', label: 'Mã HS', width: 110 },
    { key: 'className', label: 'Lớp', width: 90, sortKey: 'class_name' },
    { key: 'birthday', label: 'Ngày sinh', width: 120, hidePriority: 3 },
    { key: 'email', label: 'Email', width: 230, hidePriority: 4 },
    { key: 'phone', label: 'Điện thoại', width: 130, hidePriority: 2 },
    { key: 'score', label: 'Điểm TB', width: 120, align: 'end', sortKey: 'score', hidePriority: 1 },
    { key: 'status', label: 'Trạng thái', width: 150, value: (r) => STATUS_LABEL[r.status] },
    { key: 'note', label: 'Ghi chú', width: 160, defaultHidden: true },
  ];

  /** Template ô nhận `row` kiểu `any` nên ép về bản ghi ở đây, không index thẳng trong HTML. */
  protected colorOf(row: StudentRecord): BadgeColor {
    return STATUS_COLOR[row.status];
  }

  // ---- 1. Máy chủ giả ----
  readonly pageIndex = signal(1);
  readonly pageSize = signal(20);
  readonly sort = signal<DataTableSort | null>(null);
  readonly loading = signal(false);
  readonly activeKey = signal<DataTableRowKey | null>(null);
  readonly lastClicked = signal('');
  readonly density = signal<DataTableDensity>('default');

  readonly densityOptions: SegmentedOption[] = [
    { value: 'comfortable', label: 'Rộng' },
    { value: 'default', label: 'Vừa' },
    { value: 'compact', label: 'Gọn' },
  ];

  /** "Máy chủ" sắp xếp rồi cắt trang — bảng chỉ nhận đúng một trang. */
  private readonly sortedStudents = computed(() => {
    const sort = this.sort();
    if (!sort) return this.allStudents;
    const field: keyof StudentRecord =
      sort.key === 'class_name' ? 'className' : sort.key === 'score' ? 'score' : 'name';
    const collator = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
    const sign = sort.direction === 'asc' ? 1 : -1;
    return [...this.allStudents].sort((a, b) => {
      const x = a[field];
      const y = b[field];
      const cmp =
        typeof x === 'number' && typeof y === 'number'
          ? x - y
          : collator.compare(String(x), String(y));
      return cmp * sign;
    });
  });

  readonly pageRows = computed(() => {
    const start = (this.pageIndex() - 1) * this.pageSize();
    return this.sortedStudents().slice(start, start + this.pageSize());
  });

  readonly total = this.allStudents.length;

  onPageChange(event: DataTablePageEvent): void {
    this.simulateLoad();
    this.lastClicked.set(`Trang ${event.pageIndex}, ${event.pageSize} dòng/trang`);
  }

  onSortChange(sort: DataTableSort | null): void {
    this.sort.set(sort);
    this.pageIndex.set(1);
    this.simulateLoad();
  }

  onRowClick(event: DataTableRowClickEvent<StudentRecord>): void {
    this.activeKey.set(event.row.id);
    this.lastClicked.set(`Mở chi tiết: ${event.row.name} (${event.row.code})`);
  }

  onDensityChange(value: string | number | null): void {
    if (value === 'comfortable' || value === 'default' || value === 'compact')
      this.density.set(value);
  }

  /** Giả độ trễ mạng 700ms để thấy khung xương giữ bề rộng cột. */
  simulateLoad(): void {
    if (this.loadTimer) clearTimeout(this.loadTimer);
    this.loading.set(true);
    this.loadTimer = setTimeout(() => {
      this.loading.set(false);
      this.loadTimer = null;
    }, 700);
  }

  // ---- 2. Trạng thái ----
  readonly demoState = signal<DemoState>('empty');
  readonly retryCount = signal(0);
  readonly stateOptions: SegmentedOption[] = [
    { value: 'data', label: 'Có dữ liệu' },
    { value: 'loading', label: 'Đang tải' },
    { value: 'empty', label: 'Rỗng' },
    { value: 'error', label: 'Lỗi' },
  ];
  readonly stateRows = computed(() =>
    this.demoState() === 'data' || this.demoState() === 'loading'
      ? this.allStudents.slice(0, 5)
      : [],
  );
  readonly stateError = computed(() =>
    this.demoState() === 'error'
      ? 'Máy chủ không phản hồi (mã 503). Vui lòng thử lại sau ít phút.'
      : null,
  );

  onStateChange(value: string | number | null): void {
    if (value === 'data' || value === 'loading' || value === 'empty' || value === 'error') {
      this.demoState.set(value);
    }
  }

  onRetry(): void {
    this.retryCount.update((n) => n + 1);
    this.demoState.set('data');
  }

  // ---- 3. Chiều cao cố định ----
  readonly fixedHeight = signal(330);
  readonly heightOptions: SegmentedOption[] = [
    { value: 330, label: '330px' },
    { value: 480, label: '480px' },
  ];
  readonly heightPageIndex = signal(1);
  readonly heightPageSize = signal(20);
  readonly heightRows = computed(() => {
    const start = (this.heightPageIndex() - 1) * this.heightPageSize();
    return this.allStudents.slice(start, start + this.heightPageSize());
  });

  onHeightChange(value: string | number | null): void {
    if (value === 330 || value === 480) this.fixedHeight.set(value);
  }

  // ---- 4. Tự ẩn cột ----
  readonly boxWidth = signal<string>('100%');
  readonly widthOptions: SegmentedOption[] = [
    { value: '360px', label: '360px' },
    { value: '640px', label: '640px' },
    { value: '960px', label: '960px' },
    { value: '100%', label: '100%' },
  ];
  readonly autoHideRows = this.allStudents.slice(0, 6);

  autoHiddenLabels(columns: readonly DataTableColumn<StudentRecord>[]): string {
    return columns.length ? columns.map((c) => c.label).join(', ') : 'không cột nào';
  }

  onWidthChange(value: string | number | null): void {
    if (typeof value === 'string') this.boxWidth.set(value);
  }

  // ---- 6. Chọn nhiều ----
  readonly selectPageIndex = signal(1);
  readonly selectPageSize = signal(20);
  readonly selectedKeys = signal<DataTableRowKey[]>([]);
  readonly selectionStatus = signal('Chưa chọn dòng nào.');
  readonly selectRows = computed(() => {
    const start = (this.selectPageIndex() - 1) * this.selectPageSize();
    return this.allStudents.slice(start, start + this.selectPageSize());
  });

  /** "Máy chủ" trả TOÀN BỘ học sinh sau 800ms — cho "Chọn tất cả 120" và xuất toàn bộ. */
  readonly fetchAllStudents = (): Promise<StudentRecord[]> =>
    new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.fetchTimers.delete(timer);
        resolve(this.allStudents);
      }, 800);
      this.fetchTimers.add(timer);
    });

  onSelectionChange(rows: StudentRecord[]): void {
    this.selectionStatus.set(
      rows.length
        ? `Đã chọn ${rows.length.toLocaleString('vi-VN')}: ${rows
            .slice(0, 3)
            .map((r) => r.name)
            .join(', ')}${rows.length > 3 ? '…' : ''}`
        : 'Chưa chọn dòng nào.',
    );
  }

  notify(rows: StudentRecord[]): void {
    this.selectionStatus.set(
      `Gửi thông báo cho ${rows.length.toLocaleString('vi-VN')} học sinh (giả lập).`,
    );
  }

  /** Xoá theo KHOÁ (count = số khoá), không theo `rows` — rows chỉ có dòng bảng đã thấy. */
  remove(keys: DataTableRowKey[]): void {
    this.selectionStatus.set(`Xoá ${keys.length.toLocaleString('vi-VN')} học sinh (giả lập).`);
  }

  // ---- 7. Menu dòng ----
  readonly menuRows = this.allStudents.slice(0, 12);
  readonly menuStatus = signal('Bấm “⋯”, chuột phải lên dòng, hoặc Tab tới dòng rồi Shift+F10.');

  /** Mục theo từng dòng: đã tốt nghiệp thì khoá "Chuyển lớp" kèm lý do. */
  readonly rowMenu = (row: StudentRecord): DataTableMenuItem[] => [
    { id: 'view', label: 'Xem chi tiết', icon: 'document_text' },
    { id: 'edit', label: 'Sửa thông tin', icon: 'settings' },
    {
      id: 'move',
      label: 'Chuyển lớp',
      icon: 'arrow_right',
      disabled: row.status === 'graduated',
      disabledReason: 'Học sinh đã tốt nghiệp, không chuyển lớp được',
    },
    { id: 'copy', label: 'Sao chép mã HS', icon: 'link' },
    {
      id: 'delete',
      label: 'Xoá học sinh',
      icon: 'solar_trash_bin_trash_bold',
      danger: true,
      divider: true,
    },
  ];

  onMenuSelect(event: DataTableMenuSelectEvent<StudentRecord>): void {
    this.menuStatus.set(`${event.item.label}: ${event.row.name} (${event.row.code})`);
  }

  onMenuRowClick(event: DataTableRowClickEvent<StudentRecord>): void {
    this.menuStatus.set(`Mở chi tiết: ${event.row.name}`);
  }

  // ---- 8. Xuất ----
  readonly exportPageIndex = signal(1);
  readonly exportSelectedKeys = signal<DataTableRowKey[]>([]);
  readonly exportSummary = signal('Chọn một phạm vi để xem dữ liệu xuất.');
  readonly exportRows = computed(() => {
    const start = (this.exportPageIndex() - 1) * 10;
    return this.allStudents.slice(start, start + 10);
  });
  readonly exportColumns: DataTableColumn<StudentRecord>[] = [
    { key: 'name', label: 'Họ tên', required: true },
    { key: 'code', label: 'Mã HS', width: 110 },
    { key: 'className', label: 'Lớp', width: 90 },
    { key: 'score', label: 'Điểm TB', width: 100, align: 'end', hidePriority: 1 },
    {
      key: 'status',
      label: 'Trạng thái',
      width: 150,
      value: (r) => STATUS_LABEL[r.status],
      // File xuất dùng mã trạng thái, màn hình dùng nhãn tiếng Việt.
      exportValue: (r) => r.status,
    },
  ];

  onExport(event: DataTableExportEvent<StudentRecord>): void {
    this.exportSummary.set(
      JSON.stringify(
        {
          scope: event.scope,
          rowCount: event.rows.length,
          headers: event.headers,
          firstRow: event.values[0] ?? null,
        },
        null,
        2,
      ),
    );
  }

  exportAll(table: OlDataTable<StudentRecord>): void {
    table.requestExport('all').catch(() => this.exportSummary.set('Không xuất được dữ liệu.'));
  }

  // ---- Mã mẫu ----
  readonly selectionHtml = `<ol-data-table
  [columns]="columns"
  [rows]="pageRows()"
  [total]="total"
  [(pageIndex)]="pageIndex"
  [selectable]="true"
  [(selectedKeys)]="selectedKeys"
  [fetchAll]="fetchAll"
  (selectionChange)="selected.set($event)"
>
  <!-- Nút riêng trong thanh hàng loạt; "Đã chọn N", "Chọn tất cả N", "Bỏ chọn" có sẵn -->
  <!-- rows: dòng bảng đã thấy; keys: mọi khoá đang chọn; count = keys.length -->
  <ng-template
    olDataTableBulkActions
    let-rows
    let-keys="keys"
    let-count="count"
    let-size="buttonSize"
  >
    <ol-button color="alternative" [size]="size" (btnClick)="notify(rows)">Gửi thông báo</ol-button>
    <ol-button color="danger" [size]="size" (btnClick)="remove(keys)">Xoá {{ count }}</ol-button>
  </ng-template>
</ol-data-table>`;

  readonly selectionTs = `// Server: lấy TOÀN BỘ theo bộ lọc hiện tại cho "Chọn tất cả N" và xuất 'all'.
fetchAll = () => firstValueFrom(this.api.listAll(this.filters()));

// Khoá giữ qua trang; bảng nhớ cả DÒNG nên selectionChange có dòng của trang khác.
selectedKeys = signal<DataTableRowKey[]>([]);`;

  readonly menuHtml = `<ol-data-table
  [columns]="columns"
  [rows]="rows"
  [height]="330"
  [rowMenu]="rowMenu"
  (menuSelect)="onMenu($event)"
/>`;

  readonly menuTs = `rowMenu = (row: Student): DataTableMenuItem[] => [
  { id: 'view', label: 'Xem chi tiết', icon: 'document_text' },
  { id: 'move', label: 'Chuyển lớp', disabled: row.status === 'graduated',
    disabledReason: 'Học sinh đã tốt nghiệp, không chuyển lớp được' },
  { id: 'delete', label: 'Xoá học sinh', danger: true, divider: true },
];

onMenu({ item, row }: DataTableMenuSelectEvent<Student>) {
  if (item.id === 'delete') this.confirmDelete(row);
}`;

  readonly exportHtml = `<ol-button (btnClick)="table.requestExport('page')">Xuất trang này</ol-button>
<ol-button (btnClick)="table.requestExport('selected')">Xuất dòng đã chọn</ol-button>
<ol-button [loading]="table.exporting()" (btnClick)="exportAll(table)">Xuất toàn bộ</ol-button>

<ol-data-table #table [columns]="columns" [rows]="rows()" [selectable]="true"
  [fetchAll]="fetchAll" (exportRequest)="download($event)" />`;

  readonly exportTs = `// 'all' chờ fetchAll(): lỗi thì Promise bị từ chối — PHẢI .catch, không thì
// thành lỗi chưa bắt (bảng đã báo vùng live; app hiện thông báo riêng).
exportAll(table: OlDataTable<Student>) {
  table.requestExport('all').catch(() => this.toast.error('Không xuất được dữ liệu.'));
}

// Bảng chỉ gom dữ liệu; app tự ghi file (CSV ở đây, xlsx thì dùng thư viện riêng).
download({ headers, values }: DataTableExportEvent<Student>) {
  const csv = [headers, ...values]
    .map((line) => line.map((v) => JSON.stringify(v ?? '')).join(','))
    .join('\n');
  saveAs(new Blob(['\uFEFF' + csv], { type: 'text/csv' }), 'hoc-sinh.csv');
}`;

  readonly serverHtml = `<ol-data-table
  [columns]="columns"
  [rows]="pageRows()"
  [total]="total"
  [(pageIndex)]="pageIndex"
  [(pageSize)]="pageSize"
  [sort]="sort()"
  (sortChange)="onSortChange($event)"
  [loading]="loading()"
  [activeKey]="activeKey()"
  [showIndex]="true"
  ariaLabel="Danh sách học sinh"
  (pageChange)="reload($event)"
  (rowClick)="openDetail($event.row)"
>
  <ng-template olDataTableCell="status" let-row let-value="value">
    <ol-badge [color]="colorOf(row)">{{ value }}</ol-badge>
  </ng-template>
</ol-data-table>`;

  readonly serverTs = `import {
  OlDataTable, OL_DATA_TABLE_TEMPLATES,
  type DataTableColumn, type DataTableSort,
} from '@edmicro/olkit/data-table';

columns: DataTableColumn<Student>[] = [
  { key: 'name', label: 'Họ tên', required: true, sortKey: 'name' },
  { key: 'code', label: 'Mã HS', width: 110 },
  { key: 'email', label: 'Email', width: 230, hidePriority: 4 },
  { key: 'score', label: 'Điểm TB', width: 120, align: 'end', sortKey: 'score', hidePriority: 1 },
  { key: 'status', label: 'Trạng thái', width: 150, value: (r) => STATUS_LABEL[r.status] },
  { key: 'note', label: 'Ghi chú', width: 160, defaultHidden: true },
];

// Chế độ server: bảng KHÔNG tự sắp/cắt trang — gọi API theo sort + trang.
reload(e: DataTablePageEvent) { this.api.list({ page: e.pageIndex, size: e.pageSize, sort: this.sort() }); }`;

  readonly statesHtml = `<ol-data-table
  [columns]="columns"
  [rows]="rows()"
  [loading]="loading()"
  [error]="error()"
  emptyTitle="Chưa có học sinh"
  emptyDescription="Thêm học sinh hoặc đổi bộ lọc để xem danh sách."
  (retry)="reload()"
>
  <!-- Thay khối mặc định bằng template riêng (tuỳ chọn) — đặt TRONG ol-data-table -->
  <ng-template olDataTableEmpty>…</ng-template>
  <ng-template olDataTableError let-error>…</ng-template>
</ol-data-table>`;

  readonly stickyCss = `/* Tiêu đề bảng (không đặt height) dính theo TRANG. App có thanh đầu trang
   cố định thì đặt khoảng cách bằng chiều cao thanh, ở đâu cũng được
   (biến CSS kế thừa xuống bảng). */
:root {
  --ol-data-table-sticky-top: 64px;
}`;

  readonly heightHtml = `<ol-data-table [columns]="columns" [rows]="rows()" [total]="120" [height]="330" />`;

  readonly autoHideHtml = `<!-- Cột có hidePriority tự ẩn khi KHỐI hẹp (đo bằng ResizeObserver, không theo viewport).
     Số lớn ẩn trước; cột required hoặc không khai hidePriority không bao giờ tự ẩn. -->
<ol-data-table #table [columns]="columns" [rows]="rows" [paginated]="false" />
<p>Đang ẩn: {{ table.autoHiddenColumns().length }} cột</p>`;

  // ---- API ----
  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'columns',
      type: 'DataTableColumn<T>[]',
      description:
        'Khai báo cột (bắt buộc): key, label, width, minWidth, align, required, defaultHidden, hidePriority, sortKey, value, headerClass, cellClass.',
    },
    {
      name: 'rows',
      type: 'T[]',
      default: '[]',
      description: 'Dòng của trang hiện tại (chế độ server).',
    },
    {
      name: 'rowKey',
      type: 'string | ((row: T) => string | number)',
      default: "'id'",
      description: 'Khoá dòng — dùng cho track, activeKey.',
    },
    {
      name: 'mode',
      type: "'server' | 'client'",
      default: "'server'",
      description:
        "Gói hiện tại chỉ chạy server: bảng không tự lọc, sắp, cắt trang. Mode client hiện chỉ ảnh hưởng “Chọn tất cả N” / xuất 'all' khi không có fetchAll (dùng mọi dòng).",
    },
    {
      name: 'total',
      type: 'number | null',
      default: 'null',
      description: 'Tổng bản ghi phía máy chủ; null = số dòng đang có.',
    },
    {
      name: 'pageIndex',
      type: 'model<number>',
      default: '1',
      description: 'Trang hiện tại, bắt đầu từ 1. Hai chiều: [(pageIndex)].',
    },
    {
      name: 'pageSize',
      type: 'model<number>',
      default: '20',
      description: 'Số dòng mỗi trang. Đổi cỡ trang luôn về trang 1.',
    },
    {
      name: 'pageSizeOptions',
      type: 'number[]',
      default: '[20, 50, 100]',
      description: 'Các lựa chọn cỡ trang ở chân bảng.',
    },
    {
      name: 'paginated',
      type: 'boolean',
      default: 'true',
      description: 'false = không có chân phân trang.',
    },
    {
      name: 'sort',
      type: 'model<DataTableSort | null>',
      default: 'null',
      description:
        'Bấm tiêu đề cột có sortKey: tăng → giảm → bỏ. Server: chỉ đổi giá trị, không tự sắp.',
    },
    {
      name: 'hiddenColumns',
      type: 'model<string[] | null>',
      default: 'null',
      description: 'Cột người dùng tắt; null = theo defaultHidden. Cột required không bao giờ ẩn.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Khung xương giữ đúng các cột đang hiện và bề rộng của chúng; table có aria-busy.',
    },
    {
      name: 'error',
      type: 'string | null',
      default: 'null',
      description: 'Khác null = khối lỗi role="alert" có nút "Thử lại".',
    },
    {
      name: 'activeKey',
      type: 'string | number | null',
      default: 'null',
      description:
        'Dòng đang xem: nền bg-brand-softer + aria-current="true" (không aria-selected — đó là của chọn nhiều dòng).',
    },
    {
      name: 'showIndex',
      type: 'boolean',
      default: 'false',
      description: 'Cột STT rộng 52px, chữ số đều (tabular-nums).',
    },
    {
      name: 'indexOffset',
      type: 'number | null',
      default: 'null',
      description: 'STT bắt đầu từ offset + 1; null = (pageIndex − 1) × pageSize.',
    },
    {
      name: 'height',
      type: 'number | null',
      default: 'null',
      description:
        'px: khung cao cố định, thân cuộn dọc, tiêu đề dính đầu, chân dính đáy. null = theo nội dung, tiêu đề dính theo trang cách mép trên var(--ol-data-table-sticky-top, 0px).',
    },
    {
      name: 'density',
      type: "model<'comfortable' | 'default' | 'compact'>",
      default: "'default'",
      description: 'Chiều cao hàng 56 / 48 / 40px (đệm py-4.5 / py-3.5 / py-2.5 + dòng chữ 20px).',
    },
    {
      name: 'emptyTitle',
      type: 'string',
      default: "'Không có dữ liệu'",
      description: 'Tiêu đề khối rỗng.',
    },
    { name: 'emptyDescription', type: 'string', default: "''", description: 'Mô tả khối rỗng.' },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Bảng dữ liệu'",
      description: 'Nhãn của <table> cho trình đọc màn hình.',
    },
    {
      name: 'selectable',
      type: 'boolean',
      default: 'false',
      description:
        'Cột ô chọn 44px đầu dòng (ol-checkbox có nhãn “Chọn dòng …”), ô đầu cột “Chọn cả trang” có trạng thái một phần, thanh thao tác hàng loạt dính đáy khung. Đang có dòng chọn thì bấm dòng / Enter / Space là chọn-bỏ dòng, không phát rowClick.',
    },
    {
      name: 'selectedKeys',
      type: 'model<(string | number)[]>',
      default: '[]',
      description:
        'Khoá dòng đã chọn, giữ qua trang. Bảng nhớ DÒNG ứng với khoá lúc dòng còn trong rows, nên selectedRows() vẫn có dòng của trang khác ở mode server. Khoá app đặt mà bảng chưa từng thấy dòng vẫn được đếm (“Đã chọn N”) nhưng không có trong selectedRows(). Dòng không lấy được khoá từ rowKey: ô chọn bị khoá (dev có cảnh báo console).',
    },
    {
      name: 'fetchAll',
      type: '(() => Promise<T[]>) | null',
      default: 'null',
      description:
        "Lấy toàn bộ dòng khớp điều kiện cho “Chọn tất cả N” và requestExport('all'). Mode server cần có; mode client không có thì dùng mọi dòng đang có.",
    },
    {
      name: 'rowMenu',
      type: '((row: T) => DataTableMenuItem[]) | null',
      default: 'null',
      description:
        'Có = cột “⋯” 52px cuối dòng + chuột phải / Shift+F10 mở menu. Mục: id, label, icon, danger, divider (vạch trước mục), disabled, disabledReason (tooltip + aria-description). Khối < 768px: mục cao ≥ 44px. Dòng trả mảng rỗng: không có nút, chuột phải ra menu trình duyệt.',
    },
  ];

  readonly apiEvents: DocApiEvent[] = [
    {
      name: 'rowClick',
      type: 'DataTableRowClickEvent<T>',
      description:
        'Bấm dòng, hoặc Enter/Space khi dòng đang focus. Không phát khi bấm phần tử tương tác trong ô (nút, liên kết, ô nhập, combobox như ol-select, checkbox/switch/radio, tab, option, contenteditable, phần tử có tabindex ≥ 0 hoặc data-ol-no-row-click), và khi người dùng đang bôi chọn chữ trong dòng. Có người nghe thì dòng mới nhận focus.',
    },
    {
      name: 'pageChange',
      type: 'DataTablePageEvent',
      description: '{ pageIndex, pageSize } — phát một lần mỗi lần đổi, cùng lúc với model.',
    },
    {
      name: 'pageIndexChange',
      type: 'number',
      description: 'Phát từ model pageIndex (dùng [(pageIndex)]).',
    },
    {
      name: 'pageSizeChange',
      type: 'number',
      description: 'Phát từ model pageSize (dùng [(pageSize)]).',
    },
    {
      name: 'sortChange',
      type: 'DataTableSort | null',
      description: 'Phát từ model sort khi bấm tiêu đề (dùng [(sort)]).',
    },
    {
      name: 'hiddenColumnsChange',
      type: 'string[] | null',
      description: 'Phát từ model hiddenColumns khi gọi toggleColumn().',
    },
    {
      name: 'densityChange',
      type: "'comfortable' | 'default' | 'compact'",
      description: 'Phát từ model density (dùng [(density)]).',
    },
    { name: 'retry', type: 'void', description: 'Bấm "Thử lại" ở khối lỗi.' },
    {
      name: 'selectionChange',
      type: 'T[]',
      description:
        'Các dòng đã chọn (mọi trang) sau mỗi lần NGƯỜI DÙNG đổi chọn. App đặt selectedKeys thì không phát.',
    },
    {
      name: 'selectedKeysChange',
      type: '(string | number)[]',
      description: 'Phát từ model selectedKeys (dùng [(selectedKeys)]).',
    },
    {
      name: 'menuSelect',
      type: 'DataTableMenuSelectEvent<T>',
      description:
        '{ item, row } — chọn một mục không bị khoá. Menu đóng và trả focus TRƯỚC khi phát, nên hộp thoại mở trong handler giữ được focus.',
    },
    {
      name: 'exportRequest',
      type: 'DataTableExportEvent<T>',
      description:
        "{ scope, rows, headers, values } — headers là nhãn các cột người dùng đang bật (kể cả cột tự ẩn do khối hẹp), không gồm cột hệ thống; values: exportValue → value → row[key], undefined → null, Date → ISO, object khác → String(). Scope 'selected' chỉ xuất dòng bảng có dữ liệu (đã từng thấy trong rows hoặc lấy qua “Chọn tất cả N”) — khoá app tự đặt mà chưa thấy dòng thì không có.",
    },
  ];

  readonly apiMethods: DocApiMethod[] = [
    {
      name: 'visibleColumns',
      returnType: 'Signal<DataTableColumn<T>[]>',
      description: 'Cột đang vẽ (sau khi trừ cột tắt và cột tự ẩn).',
    },
    {
      name: 'autoHiddenColumns',
      returnType: 'Signal<DataTableColumn<T>[]>',
      description: 'Cột bị tự ẩn vì khối hẹp.',
    },
    { name: 'totalCount', returnType: 'Signal<number>', description: 'total ?? rows.length.' },
    {
      name: 'toggleSort',
      parameters: 'column: DataTableColumn<T>',
      returnType: 'void',
      description: 'Đổi chiều sắp xếp như khi bấm tiêu đề.',
    },
    {
      name: 'toggleColumn',
      parameters: 'key: string',
      returnType: 'void',
      description: 'Bật/tắt một cột (cột required không đổi).',
    },
    {
      name: 'selectedRows',
      returnType: 'Signal<T[]>',
      description: 'Dòng đã chọn ở mọi trang, theo thứ tự chọn.',
    },
    {
      name: 'selectingAll',
      returnType: 'Signal<boolean>',
      description: 'Đang chờ fetchAll() của “Chọn tất cả N” (nút trên thanh hiện đang tải).',
    },
    {
      name: 'exporting',
      returnType: 'Signal<boolean>',
      description: "Đang chờ fetchAll() của requestExport('all').",
    },
    {
      name: 'selectAllMatching',
      returnType: 'Promise<void>',
      description:
        'Chọn mọi dòng khớp điều kiện (fetchAll / mode client: mọi dòng). Đang chạy mà gọi lại thì trả chính Promise đó. Trong lúc chờ mà người dùng đổi chọn, rows/fetchAll đổi hoặc bảng bị huỷ: bỏ kết quả. Lỗi: giữ nguyên lựa chọn, báo vùng live, Promise bị từ chối.',
    },
    { name: 'clearSelection', returnType: 'void', description: 'Bỏ chọn mọi dòng mọi trang.' },
    {
      name: 'requestExport',
      parameters: "scope: 'page' | 'selected' | 'all'",
      returnType: 'Promise<void>',
      description:
        "Gom dữ liệu rồi phát (exportRequest). 'all' cần fetchAll ở mode server; đang chạy mà gọi lại thì trả chính Promise đó (một lần phát); lỗi thì không phát và Promise bị từ chối — gọi phải có .catch.",
    },
    {
      name: 'openRowMenu',
      parameters:
        'row: T, anchor: HTMLElement | { x: number; y: number }, options?: { autoFocus?: boolean }',
      returnType: 'void',
      description:
        'Mở menu dòng tại phần tử hoặc điểm trên cửa sổ (vd từ thẻ ở view khác). autoFocus: true (mở bằng bàn phím) đưa tiêu điểm vào mục đầu không khoá.',
    },
    { name: 'closeRowMenu', returnType: 'void', description: 'Đóng menu dòng.' },
  ];

  readonly templateProperties: DocApiProperty[] = [
    {
      name: 'olDataTableCell="key"',
      type: 'let-row · let-value="value" · let-index="index" · let-column="column"',
      description:
        'Ô tuỳ biến của cột key. Không có thì in value(row) ?? row[key]; rỗng hiện "–" chữ mờ.',
    },
    {
      name: 'olDataTableHeader="key"',
      type: 'let-column',
      description: 'Nội dung tiêu đề tuỳ biến (vẫn nằm trong nút sắp xếp nếu cột có sortKey).',
    },
    { name: 'olDataTableEmpty', type: '—', description: 'Thay khối ol-empty mặc định.' },
    {
      name: 'olDataTableError',
      type: 'let-error',
      description: 'Thay khối lỗi mặc định (khi đó tự đặt nút thử lại).',
    },
    {
      name: 'olDataTableBulkActions',
      type: 'let-rows · let-keys="keys" · let-count="count" · let-size="buttonSize"',
      description:
        "Nút riêng trong thanh hàng loạt, đứng trước “Bỏ chọn”. rows chỉ gồm dòng bảng đã từng thấy (trong rows hoặc qua “Chọn tất cả N”); keys là MỌI khoá đang chọn; count = số khoá (số ở “Đã chọn N”) — thao tác theo khoá (xoá, gọi API) dùng keys. buttonSize ('sm' | 'l', Extract<ButtonSize>) là 'l' (48px) khi khối hẹp, 'sm' khi rộng — đặt [size]=\"size\" để nút cao bằng nút của thanh. Khối hẹp: nút của app nằm một hàng riêng, nhiều nút thì cuộn ngang trong thanh.",
    },
  ];
}
