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
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlInput } from '@edmicro/olkit/input';
import {
  OL_DATA_TABLE_TEMPLATES,
  OlDataTable,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableExportEvent,
  type DataTableFilters,
  type DataTableMenuItem,
  type DataTableMenuSelectEvent,
  type DataTablePageEvent,
  type DataTableRowClickEvent,
  type DataTableRowKey,
  type DataTableSort,
  type DataTableView,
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

export interface PupilRecord {
  id: number;
  name: string;
  className: string;
  gender: 'Nam' | 'Nữ';
  province: string;
  score: number | null;
}

const PUPIL_FAMILY = [
  'Nguyễn',
  'Trần',
  'Lê',
  'Phạm',
  'Hoàng',
  'Huỳnh',
  'Vũ',
  'Võ',
  'Đặng',
  'Bùi',
  'Đỗ',
  'Hồ',
  'Ngô',
  'Dương',
  'Lý',
  'Đinh',
  'Đoàn',
  'Âu',
];
const PUPIL_MIDDLE = ['Văn', 'Thị', 'Minh', 'Ngọc', 'Hữu', 'Thu', 'Đức', 'Gia', 'Bảo', 'Khánh'];
const PUPIL_GIVEN = [
  'An',
  'Anh',
  'Ánh',
  'Bình',
  'Châu',
  'Cường',
  'Đạt',
  'Dũng',
  'Giang',
  'Hà',
  'Hải',
  'Hương',
  'Khoa',
  'Lâm',
  'Linh',
  'Long',
  'My',
  'Nam',
  'Ngân',
  'Nhung',
  'Phúc',
  'Quân',
  'Sơn',
  'Thảo',
  'Tú',
  'Uyên',
  'Việt',
  'Yến',
];
/** "Lớp 6A1" … "Lớp 12A2": Collator numeric xếp lớp 6 trước lớp 10 (so chữ thì ngược). */
const PUPIL_CLASSES = [
  'Lớp 6A1',
  'Lớp 7A2',
  'Lớp 9A1',
  'Lớp 10A1',
  'Lớp 10A2',
  'Lớp 11A3',
  'Lớp 12A2',
];
const PUPIL_PROVINCES = [
  'Hà Nội',
  'Hải Phòng',
  'Đà Nẵng',
  'TP. Hồ Chí Minh',
  'Cần Thơ',
  'Thừa Thiên Huế',
  'Đắk Lắk',
  'Bắc Ninh',
  'Quảng Ninh',
  'Nghệ An',
];

/** 300 học sinh sinh TẤT ĐỊNH — e2e đếm được, ảnh không đổi giữa các lần chạy. */
function buildPupils(count: number): PupilRecord[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${PUPIL_FAMILY[i % PUPIL_FAMILY.length]} ${PUPIL_MIDDLE[(i * 7) % PUPIL_MIDDLE.length]} ${PUPIL_GIVEN[(i * 11) % PUPIL_GIVEN.length]}`,
    className: PUPIL_CLASSES[(i * 3) % PUPIL_CLASSES.length],
    gender: i % 3 === 1 ? 'Nam' : 'Nữ',
    province: PUPIL_PROVINCES[(i * 7) % PUPIL_PROVINCES.length],
    // Vài ô trống: luôn xuống cuối khi sắp xếp, ở cả hai chiều.
    score: i % 23 === 5 ? null : Math.round((4 + ((i * 37) % 61) / 10) * 10) / 10,
  }));
}

@Component({
  selector: 'app-data-table-doc',
  standalone: true,
  imports: [
    OlDataTable,
    ...OL_DATA_TABLE_TEMPLATES,
    OlBadge,
    OlButton,
    OlCheckbox,
    OlInput,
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
      if (this.searchTimer) clearTimeout(this.searchTimer);
      for (const timer of this.fetchTimers) clearTimeout(timer);
    });
  }

  private readonly fetchTimers = new Set<ReturnType<typeof setTimeout>>();

  protected readonly allStudents = buildStudents(120);

  /**
   * `card`: vai trò của cột khi dòng hiện dạng thẻ (khối < 768px, view Thẻ /
   * Lưới) — Họ tên là tiêu đề, Mã HS phụ đề, Trạng thái huy hiệu, còn lại là
   * lưới nhãn–giá trị (ô trống tự ẩn), Ghi chú không lên thẻ.
   */
  readonly columns: DataTableColumn<StudentRecord>[] = [
    { key: 'name', label: 'Họ tên', required: true, sortKey: 'name', card: 'title' },
    { key: 'code', label: 'Mã HS', width: 110, card: 'subtitle' },
    { key: 'className', label: 'Lớp', width: 90, sortKey: 'class_name' },
    { key: 'birthday', label: 'Ngày sinh', width: 120, hidePriority: 3 },
    { key: 'email', label: 'Email', width: 230, hidePriority: 4 },
    { key: 'phone', label: 'Điện thoại', width: 130, hidePriority: 2 },
    { key: 'score', label: 'Điểm TB', width: 120, align: 'end', sortKey: 'score', hidePriority: 1 },
    {
      key: 'status',
      label: 'Trạng thái',
      width: 150,
      value: (r) => STATUS_LABEL[r.status],
      card: 'badge',
    },
    { key: 'note', label: 'Ghi chú', width: 160, defaultHidden: true, card: 'hide' },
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

  // ---- 10. Chế độ xem & thẻ ----
  readonly viewMode = signal<DataTableView>('table');
  readonly viewDensity = signal<DataTableDensity>('default');
  readonly viewHidden = signal<string[] | null>(null);
  readonly viewActiveKey = signal<DataTableRowKey | null>(null);
  readonly viewStatus = signal('Bấm thẻ/dòng để mở; trên thẻ có “⋯” và hai nút nhanh.');
  readonly allViews: DataTableView[] = ['table', 'compact', 'card', 'grid'];
  readonly viewOptions: SegmentedOption[] = [
    { value: 'table', label: 'Bảng' },
    { value: 'compact', label: 'Gọn' },
    { value: 'card', label: 'Thẻ' },
    { value: 'grid', label: 'Lưới' },
  ];
  readonly viewLabels: Record<DataTableView, string> = {
    table: 'Bảng',
    compact: 'Gọn',
    card: 'Thẻ',
    grid: 'Lưới',
  };
  /** Cột cho hộp bật/tắt: cột `required` khoá (luôn hiện). */
  readonly toggleableColumns = this.columns;

  onViewModeChange(value: string | number | null): void {
    if (value === 'table' || value === 'compact' || value === 'card' || value === 'grid')
      this.viewMode.set(value);
  }

  onViewDensityChange(value: string | number | null): void {
    if (value === 'comfortable' || value === 'default' || value === 'compact')
      this.viewDensity.set(value);
  }

  /** Cột đang bật theo `hiddenColumns` (null = theo defaultHidden), như bảng tính. */
  isViewColumnShown(column: DataTableColumn<StudentRecord>): boolean {
    if (column.required) return true;
    const hidden = this.viewHidden();
    return hidden ? !hidden.includes(column.key) : !column.defaultHidden;
  }

  onViewRowClick(event: DataTableRowClickEvent<StudentRecord>): void {
    this.viewActiveKey.set(event.row.id);
    this.viewStatus.set(`Mở chi tiết: ${event.row.name} (${event.row.code})`);
  }

  onViewMenuSelect(event: DataTableMenuSelectEvent<StudentRecord>): void {
    this.viewStatus.set(`${event.item.label}: ${event.row.name} (${event.row.code})`);
  }

  onQuickAction(action: string, row: StudentRecord): void {
    this.viewStatus.set(`${action}: ${row.name} (${row.code})`);
  }

  readonly viewsHtml = `<ol-segmented ariaLabel="Chế độ xem" [options]="viewOptions"
  [value]="view()" (valueChange)="view.set($any($event))" />
@for (column of columns; track column.key) {
  <ol-checkbox [label]="column.label" [disabled]="!!column.required"
    [checked]="isShown(column)" (checkedChange)="table.toggleColumn(column.key)" />
}
<ol-button color="alternative" size="sm" (btnClick)="table.resetPrefs()">Khôi phục</ol-button>

<ol-data-table
  #table
  mode="client"
  [columns]="columns"
  [rows]="students"
  [(view)]="view"
  [(density)]="density"
  [(hiddenColumns)]="hiddenColumns"
  [allowedViews]="['table', 'compact', 'card', 'grid']"
  storageKey="docs-demo"
  [rowMenu]="rowMenu"
  (rowClick)="open($event.row)"
>
  <ng-template olDataTableCell="status" let-row let-value="value">
    <ol-badge [color]="colorOf(row)" [dot]="true">{{ value }}</ol-badge>
  </ng-template>
  <!-- Thao tác nhanh: hiện khi rê chuột / focus ở máy có chuột, luôn hiện trên cảm ứng. -->
  <ng-template olDataTableCardActions let-row let-size="buttonSize">
    <ol-button color="alternative" [size]="size" (btnClick)="call(row)">Gọi điện</ol-button>
    <ol-button color="alternative" [size]="size" (btnClick)="message(row)">Nhắn tin</ol-button>
  </ng-template>
</ol-data-table>`;

  readonly viewsTs = `// Vai trò cột trên thẻ (mặc định 'meta' — lưới nhãn–giá trị, ô trống tự ẩn).
columns: DataTableColumn<Student>[] = [
  { key: 'name', label: 'Họ tên', required: true, card: 'title' },
  { key: 'code', label: 'Mã HS', width: 110, card: 'subtitle' },
  { key: 'status', label: 'Trạng thái', width: 150, card: 'badge' },
  { key: 'email', label: 'Email', width: 230 },            // meta
  { key: 'note', label: 'Ghi chú', width: 160, card: 'hide' },
];

// storageKey (RIÊNG mỗi bảng): { hiddenColumns, view, density } lưu ở localStorage['ol-data-table:docs-demo'],
// đọc khi khởi tạo và khi khoá đổi (thắng giá trị app truyền), ghi mỗi lần đổi;
// resetPrefs() xoá và về giá trị app truyền lúc khởi tạo.
view = signal<DataTableView>('table');
density = signal<DataTableDensity>('default');
hiddenColumns = signal<string[] | null>(null);`;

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

  onExportCancel(): void {
    this.exportSummary.set('Bộ lọc đã đổi nên chưa xuất. Hãy xuất lại.');
  }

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

  // ---- 9. Dữ liệu phía máy (client) ----
  readonly pupils = buildPupils(300);
  readonly pupilColumns: DataTableColumn<PupilRecord>[] = [
    { key: 'name', label: 'Họ tên', required: true, sortKey: 'name' },
    { key: 'className', label: 'Lớp', width: 120, sortKey: 'class_name' },
    { key: 'gender', label: 'Giới tính', width: 120, hidePriority: 2 },
    { key: 'province', label: 'Tỉnh/thành', width: 170, sortKey: 'province', hidePriority: 3 },
    {
      key: 'score',
      label: 'Điểm TB',
      width: 110,
      align: 'end',
      hidePriority: 1,
      searchable: false,
    },
  ];
  /** Chữ trong ô tìm (hiện ngay); `clientSearch` chỉ đổi sau 300ms gõ xong. */
  readonly searchText = signal('');
  readonly clientSearch = signal('');
  readonly clientFilters = signal<DataTableFilters>({});
  readonly clientSort = signal<DataTableSort | null>(null);
  readonly clientPageIndex = signal(1);
  readonly clientPageSize = signal(20);
  readonly clientSelectedKeys = signal<DataTableRowKey[]>([]);
  readonly clientExportSummary = signal('Chưa xuất.');
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  /** Debounce tạm trong demo — toolbar của bảng (gói sau) sẽ tự làm. */
  onSearchInput(value: string): void {
    this.searchText.set(value);
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.searchTimer = null;
      this.clientSearch.set(value);
    }, 300);
  }

  clearClientQuery(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchText.set('');
    this.clientSearch.set('');
    this.clientFilters.set({});
  }

  /** "21–40 / 213": khoảng dòng đang hiện trên tổng sau lọc. */
  rangeLabel(total: number): string {
    if (!total) return '0 / 0';
    const start = (this.clientPageIndex() - 1) * this.clientPageSize() + 1;
    const end = Math.min(total, start + this.clientPageSize() - 1);
    const format = (n: number) => n.toLocaleString('vi-VN');
    return `${format(start)}–${format(end)} / ${format(total)}`;
  }

  /** Bật/tắt một giá trị trong danh sách đang lọc của cột. */
  toggleValue(values: readonly unknown[], value: unknown, checked: boolean): unknown[] {
    const rest = values.filter((v) => v !== value);
    return checked ? [...rest, value] : rest;
  }

  onClientExport(event: DataTableExportEvent<PupilRecord>): void {
    this.clientExportSummary.set(
      `Xuất ${event.scope}: ${event.rows.length.toLocaleString('vi-VN')} dòng — ${event.rows
        .slice(0, 3)
        .map((r) => r.name)
        .join(', ')}${event.rows.length > 3 ? '…' : ''}`,
    );
  }

  exportClient(table: OlDataTable<PupilRecord>, scope: 'page' | 'selected' | 'all'): void {
    table.requestExport(scope).catch(() => this.clientExportSummary.set('Không xuất được.'));
  }

  // ---- Mã mẫu ----
  readonly clientHtml = `<ol-input ariaLabel="Tìm học sinh" placeholder="Tìm tên, lớp, tỉnh (không dấu cũng được)"
  [value]="searchText()" (valueChange)="onSearchInput($event)" />

<ol-data-table #table mode="client" [columns]="columns" [rows]="pupils"
  [(search)]="search" [(filters)]="filters" [(sort)]="sort"
  [(pageIndex)]="pageIndex" [selectable]="true" [(selectedKeys)]="selectedKeys"
  (exportRequest)="download($event)">
  <!-- Nút phễu trong tiêu đề cột "Lớp" mở bảng nổi chứa template này -->
  <ng-template olDataTableFilter="className" let-values let-options="options" let-setValues="setValues" let-clear="clear">
    @for (option of options; track option) {
      <ol-checkbox [label]="option" [checked]="values.includes(option)"
        (checkedChange)="setValues(toggleValue(values, option, $event))" />
    }
    <ol-button color="alternative" size="sm" (btnClick)="clear()">Bỏ lọc</ol-button>
  </ng-template>
</ol-data-table>
<p>Đang lọc {{ table.filterCount() }} cột · {{ table.totalCount() }} dòng khớp</p>`;

  readonly clientTs = `// mode="client": rows là TOÀN BỘ dữ liệu; bảng tự tìm không dấu ("nguyen" khớp
// "Nguyễn", "dang" khớp "Đặng"), lọc nhiều giá trị, sắp Collator 'vi' (numeric:
// "Lớp 6A1" trước "Lớp 10A1"; ô trống luôn cuối) và cắt trang.
search = signal('');
filters = signal<DataTableFilters>({});

toggleValue(values: readonly unknown[], value: unknown, checked: boolean) {
  const rest = values.filter((v) => v !== value);
  return checked ? [...rest, value] : rest;
}`;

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

  readonly headerStyleHtml = `<!-- Phân trang gọn, riêng tiêu đề in hoa; hiện đủ mọi chữ -->
<ol-data-table [columns]="columns" [rows]="rows()" appearance="plain" headerStyle="strong" cellOverflow="wrap-all" />`;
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
      description: 'Khai báo cột (bắt buộc) — từng trường xem bảng “DataTableColumn<T>” bên dưới.',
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
        "server: rows là một trang, bảng không tự tìm/lọc/sắp (search, filters, sort chỉ là trạng thái để app gọi API). client: rows là toàn bộ dữ liệu, bảng tự tìm không dấu, lọc, sắp (Intl.Collator 'vi', numeric; ô trống luôn cuối) và cắt trang; totalCount = số dòng sau lọc; “Chọn tất cả N” và xuất 'all' dùng dòng sau lọc + sắp (không fetchAll).",
    },
    {
      name: 'search',
      type: 'model<string>',
      default: "''",
      description:
        'Từ khoá. Client: giữ dòng có một cột searchable !== false (kể cả cột đang ẩn) chứa từ khoá, so không dấu (đ → d) và không phân biệt hoa thường. Tìm theo giá trị THÔ của cột (value(row) nếu có, không thì row[key]), không theo chữ đang hiện trong template ô: điểm 1234 vẽ thành “1.234” thì gõ “1.234” không khớp — muốn khớp chữ hiển thị thì cho value() trả đúng chuỗi đó. Server: bảng không tự lọc. Đổi (cả hai mode) → về trang 1 (trừ khi app đặt pageIndex cùng lượt, vd khôi phục ?q=…&page=3 từ URL: giữ trang app đặt), bỏ kết quả “Chọn tất cả N” đang chờ.',
    },
    {
      name: 'filters',
      type: 'model<Record<string, readonly unknown[]>>',
      default: '{}',
      description:
        'Lọc nhiều giá trị theo column.key. Client: giữ dòng khi value() của cột nằm trong mảng (giá trị là mảng: có phần tử chung; số, chuỗi, boolean so theo String — “true” từ URL khớp true; Date so getTime, Date hỏng coi như ô trống); mảng rỗng = không lọc; nhiều cột = VÀ. Server: chỉ hiện dấu “đang lọc” trên nút phễu. Đổi → về trang 1 (cùng ngoại lệ với search). Lựa chọn (selectedKeys) giữ qua lọc.',
    },
    {
      name: 'total',
      type: 'number | null',
      default: 'null',
      description: 'Tổng bản ghi phía máy chủ; null = số dòng đang có. Mode client bỏ qua.',
    },
    {
      name: 'pageIndex',
      type: 'model<number>',
      default: '1',
      description:
        'Trang hiện tại, bắt đầu từ 1. Hai chiều: [(pageIndex)]. Đổi search/filters → về trang 1, TRỪ khi app đặt pageIndex cùng lượt (khôi phục ?q=…&page=3 từ URL) — nhưng chỉ nhận ra khi giá trị pageIndex khác cũ: đặt đúng số trang đang có thì vẫn về trang 1. Client: vượt số trang sau lọc thì tự kẹp về trang cuối hợp lệ (không kẹp khi loading).',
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
      name: 'rowLabel',
      type: '((row: T) => string) | null',
      default: 'null',
      description:
        'Tên dòng cho bộ đọc màn hình ở ô chọn và nút thao tác. Trống thì lấy giá trị cột đầu.',
    },
    {
      name: 'paginationUnit',
      type: 'string',
      default: "'bản ghi'",
      description: 'Đơn vị ở chân bảng, ví dụ "Hiển thị 1 - 20 trong 120 trường".',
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
        'Bấm tiêu đề cột có sortKey: tăng → giảm → bỏ. Server: chỉ đổi giá trị, không tự sắp. Client: sắp theo cột có column.sortKey === sort.key.',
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
      name: 'fitViewport',
      type: 'boolean',
      default: 'false',
      description:
        'Khung cao vừa khung nhìn: bảng đo đỉnh khung và phần nằm dưới nó, đặt chiều cao để chạm đáy màn — thân cuộn trong khung, tiêu đề dính, phân trang luôn ở đáy. Đo lại khi trang đổi cao hoặc đổi cỡ cửa sổ. height có giá trị thì thắng.',
    },
    {
      name: 'fitViewportMinWidth',
      type: 'number',
      default: '768',
      description:
        'Khung nhìn hẹp hơn mức này thì fitViewport không áp — bảng theo nội dung, cuộn cả trang (điện thoại).',
    },
    {
      name: 'fitViewportMinHeight',
      type: 'number',
      default: '360',
      description: 'fitViewport không thu khung thấp hơn mức này (px) dù đầu trang cao.',
    },
    {
      name: 'bordered',
      type: 'boolean',
      default: 'true',
      description:
        'false = bỏ viền + bo góc của khung, cho bảng đặt sát mép trong một thẻ đã có viền (thanh điều khiển + bảng chung khung) — tránh hai lớp viền và góc bo lộ ở hàng tiêu đề.',
    },
    {
      name: 'appearance',
      type: "'default' | 'plain'",
      default: "'default'",
      description:
        'plain = tiêu đề cột chữ thường trên nền xám nhạt và nút phân trang không viền, cho bảng quản trị nhiều dòng.',
    },
    {
      name: 'headerStyle',
      type: "'auto' | 'plain' | 'strong'",
      default: "'auto'",
      description:
        'Kiểu hàng tiêu đề, tách khỏi appearance (vốn đổi cả phân trang). strong: in hoa, nền xanh nhạt; plain: chữ thường, nền xám; auto: theo appearance.',
    },
    {
      name: 'striped',
      type: 'boolean',
      default: 'false',
      description: 'Dòng chẵn nền xám nhạt.',
    },
    {
      name: 'cellBorder',
      type: 'boolean',
      default: 'false',
      description: 'Kẻ dọc giữa các cột.',
    },
    {
      name: 'stickyActions',
      type: 'boolean',
      default: 'false',
      description: 'Ghim cột nút thao tác ở mép phải khi bảng cuộn ngang.',
    },
    {
      name: 'loadingMode',
      type: "'keep' | 'skeleton'",
      default: "'keep'",
      description:
        'Tải lại khi đang có dòng: giữ dòng cũ (mờ, khóa bấm) hay thay bằng khung xương. Chưa có dòng thì luôn là khung xương.',
    },
    {
      name: 'columnsResizable',
      type: 'boolean',
      default: 'false',
      description:
        'Kéo mép tiêu đề (hoặc phím ←/→) để đổi bề rộng cột; bấm đúp trả về mặc định. Có `storageKey` thì nhớ cho lần sau.',
    },
    {
      name: 'cellOverflow',
      type: "'wrap' | 'truncate' | 'wrap-all'",
      default: "'wrap'",
      description:
        "'wrap' chữ dài xuống dòng. 'truncate' một dòng cắt \"…\", rê chuột hiện đủ qua title (chỉ khi thật sự bị cắt). Cột đặt wrap riêng thì thắng; template ô tự dựng khối cần tự gắn truncate / min-w-0. 'wrap-all' hiện đủ mọi chữ, kể cả chữ template tự cắt.",
    },
    {
      name: 'density',
      type: "model<'comfortable' | 'default' | 'compact'>",
      default: "'default'",
      description:
        'Chiều cao hàng 56 / 48 / 40px (đệm py-4.5 / py-3.5 / py-2.5 + dòng chữ 20px). Gọn còn bớt đệm ngang (px-3) và chữ 13px, chân phân trang px-3 py-2.',
    },
    {
      name: 'view',
      type: "model<'table' | 'compact' | 'card' | 'grid'>",
      default: "'table'",
      description:
        'Bảng / Gọn (bảng mật độ gọn, không đổi model density) / Thẻ (danh sách thẻ 1 cột) / Lưới (thẻ chia cột tự động, mỗi cột ≥ 260px). Thứ thật sự vẽ là effectiveView().',
    },
    {
      name: 'allowedViews',
      type: 'DataTableView[]',
      default: "['table', 'compact', 'card']",
      description:
        "Chế độ được phép. view (hoặc view đã lưu) ngoài danh sách vẽ như 'table'. Muốn Lưới thì thêm 'grid'.",
    },
    {
      name: 'cardBreakpoint',
      type: 'number',
      default: '768',
      description:
        'Khối chứa bảng (đo bằng ResizeObserver, KHÔNG theo viewport) hẹp hơn mức này → luôn vẽ thẻ: hết cuộn ngang trên điện thoại. 0 = không tự chuyển — cho bảng cần lọc tiêu đề trên điện thoại.',
    },
    {
      name: 'storageKey',
      type: 'string | null',
      default: 'null',
      description:
        "Có = nhớ { hiddenColumns, view, density } ở localStorage['ol-data-table:' + key]. Khoá phải RIÊNG cho mỗi bảng — hai bảng chung khoá đè tuỳ chọn của nhau. Đọc khi khởi tạo (thắng giá trị app truyền, báo ra model): JSON hỏng thì bỏ, view ngoài allowedViews → 'table'; khoá cột chưa có trong columns vẫn giữ (columns nạp muộn không làm mất cột đã ẩn, khoá lạ vô hại). Đổi khoá sau khởi tạo (kể cả null → có khoá): đọc khoá mới, phần khoá mới không lưu về giá trị app truyền lúc khởi tạo, KHÔNG ghi trong lượt đổi; null = ngừng đọc/ghi. Ghi mỗi lần người dùng đổi về sau (không ghi lần dựng đầu). Không có localStorage (SSR, bị chặn) → bỏ qua im lặng.",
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
      description:
        'Nhãn cho trình đọc màn hình: của <table> ở dạng bảng, và của danh sách role="list" ở dạng thẻ/lưới.',
    },
    {
      name: 'selectable',
      type: 'boolean',
      default: 'false',
      description:
        'Cột ô chọn 44px đầu dòng (ol-checkbox có nhãn “Chọn dòng …”), ô đầu cột “Chọn cả trang” có trạng thái một phần, thanh thao tác hàng loạt dính đáy khung. Đang có dòng chọn thì bấm dòng / Enter / Space là chọn-bỏ dòng, không phát rowClick.',
    },
    {
      name: 'cardSelectable',
      type: 'boolean',
      default: 'true',
      description:
        'Dạng thẻ cũng có ô chọn, “Chọn cả trang” và thanh hàng loạt khi selectable. Tắt thì lựa chọn vẫn giữ trong model, về dạng bảng hiện lại.',
    },
    {
      name: 'rowSelectable',
      type: '((row: T) => boolean | string) | null',
      default: 'null',
      description:
        'Dòng nào chọn được. Trả false hoặc chuỗi lý do thì khóa ô chọn; lý do hiện ở tooltip (bảng) hoặc dưới tiêu đề (thẻ). “Chọn cả trang” và “Chọn tất cả” bỏ qua dòng khóa.',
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
        'Bấm dòng, hoặc Enter/Space khi dòng đang focus. Không phát khi bấm phần tử tương tác trong ô (nút, liên kết, ô nhập, combobox như ol-select, checkbox/switch/radio, tab, option, contenteditable, phần tử có tabindex ≥ 0 hoặc data-ol-no-row-click), và khi người dùng đang bôi chọn chữ trong dòng. Có người nghe thì dòng mới nhận focus. Dạng thẻ: bấm thẻ / Enter trên thẻ, cùng luật bỏ qua. Đang có dòng chọn thì không phát.',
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
    {
      name: 'viewChange',
      type: "'table' | 'compact' | 'card' | 'grid'",
      description: 'Phát từ model view (dùng [(view)]), kể cả khi tuỳ chọn đã lưu được nạp.',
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
      name: 'exportCancel',
      type: 'output<void>',
      description:
        "requestExport('all') bị bỏ vì fetchAll, search hoặc filters đổi trong lúc chờ. Không có exportRequest; app nên báo người dùng xuất lại.",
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
      name: 'effectiveView',
      returnType: "Signal<'table' | 'compact' | 'card' | 'grid'>",
      description:
        "Chế độ đang vẽ: khối < cardBreakpoint → 'card'; view ngoài allowedViews → 'table'; còn lại = view. Host có data-view bằng giá trị này.",
    },
    {
      name: 'resetPrefs',
      returnType: 'void',
      description:
        'Xoá tuỳ chọn đã lưu (storageKey) và về giá trị app truyền lúc khởi tạo (view, density, hiddenColumns — null thì theo defaultHidden), không về mặc định của kit. Không ghi lại khoá vừa xoá.',
    },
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
    {
      name: 'totalCount',
      returnType: 'Signal<number>',
      description: 'Server: total ?? rows.length. Client: số dòng sau tìm + lọc.',
    },
    {
      name: 'filterCount',
      returnType: 'Signal<number>',
      description:
        'Số cột đang lọc (mảng không rỗng trong filters). KHÔNG tính search — từ khoá có ô riêng.',
    },
    {
      name: 'matchingRows',
      returnType: 'Signal<T[]>',
      description:
        'Mọi dòng khớp điều kiện, chưa cắt trang. Client: sau tìm + lọc + sắp (đổi trang không tính lại). Server: rows (bảng không tự lọc).',
    },
    {
      name: 'setFilterValues',
      parameters: 'key: string, values: readonly unknown[]',
      returnType: 'void',
      description: 'Ghi giá trị lọc của một cột vào filters (mảng rỗng = xoá khoá).',
    },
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

  /** Trường của `DataTableColumn<T>` — đối chiếu `data-table.types.ts`. */
  readonly dataTableColumnFields: DocApiProperty[] = [
    {
      name: 'key',
      type: 'string',
      description:
        'Định danh cột (bắt buộc, duy nhất): khoá của hiddenColumns, filters, template ô/tiêu đề/lọc; giá trị mặc định là row[key].',
    },
    {
      name: 'label',
      type: 'string',
      description:
        'Chữ tiêu đề cột (bắt buộc); cũng là nhãn trên thẻ, tên cột ở menu Cột và tiêu đề cột khi xuất.',
    },
    {
      name: 'width',
      type: 'number',
      default: '—',
      description:
        'Bề rộng px. Bỏ trống = cột co giãn, tối thiểu minWidth ?? 240. Khối rộng thì cột cố định được nới tới ×1,4.',
    },
    {
      name: 'minWidth',
      type: 'number',
      default: '240',
      description: 'Bề rộng tối thiểu của cột co giãn (cột không đặt width).',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end'",
      default: "'start'",
      description: 'Căn chữ của tiêu đề và ô.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description:
        'Không ẩn được: bỏ qua hiddenColumns, không bao giờ tự ẩn, ô của nó trong menu Cột bị khoá.',
    },
    {
      name: 'defaultHidden',
      type: 'boolean',
      default: 'false',
      description: 'Ẩn khi hiddenColumns là null (chưa ai chọn). Người dùng bật lại được.',
    },
    {
      name: 'hidePriority',
      type: 'number',
      default: '—',
      description:
        'Có = được TỰ ẩn khi khối hẹp hơn tổng bề rộng; số lớn ẩn trước. Không có = không bao giờ tự ẩn (bảng cuộn ngang trong khung). Thẻ vẫn hiện cột tự ẩn.',
    },
    {
      name: 'sortKey',
      type: 'string',
      default: '—',
      description:
        'Có = tiêu đề bấm để sắp (tăng → giảm → bỏ) và cột có trong menu Sắp xếp của toolbar. Server: giá trị gửi ra qua sort.key; client: sắp theo value().',
    },
    {
      name: 'value',
      type: '(row: T) => unknown',
      default: 'row[key]',
      description:
        'Giá trị thô của ô: in mặc định, tìm, lọc, sắp, thẻ, xuất (khi không có exportValue).',
    },
    {
      name: 'searchable',
      type: 'boolean',
      default: 'true',
      description: 'Client: ô tìm có xét cột này không (kể cả khi cột đang ẩn).',
    },
    {
      name: 'exportValue',
      type: '(row: T) => string | number | boolean | null | undefined',
      default: 'value()',
      description: 'Giá trị khi xuất (vd ngày đã định dạng, tên thay vì mã).',
    },
    {
      name: 'card',
      type: "'title' | 'subtitle' | 'badge' | 'meta' | 'hide'",
      default: "'meta'",
      description:
        "Vai trò trên thẻ: tiêu đề đậm, phụ đề, hàng huy hiệu, lưới “nhãn: giá trị”, hoặc không lên thẻ. Ô rỗng (null, '', '-', '–', '—') bị bỏ — trừ cột có template ô (template tự dựng nội dung) và cột title.",
    },
    {
      name: 'headerClass',
      type: 'string',
      default: '—',
      description: 'Lớp thêm cho ô tiêu đề cột (thẻ th trong thead).',
    },
    {
      name: 'cellClass',
      type: 'string',
      default: '—',
      description: 'Lớp thêm cho ô dữ liệu <td> (không áp lên thẻ).',
    },
    {
      name: 'wrap',
      type: 'boolean',
      default: '—',
      description:
        'Ghi đè cellOverflow của bảng cho cột này: true xuống dòng, false một dòng cắt "…". Bỏ trống = theo bảng.',
    },
  ];

  /** Trường của `DataTableMenuItem` (menu dòng, menu “⋯” của toolbar). */
  readonly dataTableMenuItemFields: DocApiProperty[] = [
    {
      name: 'id',
      type: 'string',
      description: 'Định danh mục — app phân biệt mục ở menuSelect / moreSelect.',
    },
    { name: 'label', type: 'string', description: 'Chữ hiển thị.' },
    {
      name: 'icon',
      type: 'string',
      default: '—',
      description: 'Tên icon đã đăng ký (bộ lõi hoặc provideOlIcons).',
    },
    {
      name: 'danger',
      type: 'boolean',
      default: 'false',
      description: 'Màu token danger (xoá, khoá…).',
    },
    {
      name: 'divider',
      type: 'boolean',
      default: 'false',
      description: 'Vạch ngăn (role="separator") TRƯỚC mục này.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'aria-disabled="true", không phát chọn, vẫn focus được để đọc lý do.',
    },
    {
      name: 'disabledReason',
      type: 'string',
      default: '—',
      description: 'Lý do khoá: tooltip + aria-description khi disabled.',
    },
  ];

  readonly dataTableTemplateProperties: DocApiProperty[] = [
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
    {
      name: 'olDataTableFilter="key"',
      type: 'let-values · let-options="options" · let-setValues="setValues" · let-clear="clear" · let-close="close" · let-column="column"',
      description:
        'Nội dung bảng nổi lọc của cột: tiêu đề có nút phễu 32px (44px khi khối < 768px) aria-label “Lọc cột {label}”, aria-expanded theo bảng nổi; cột đang lọc có chấm brand và aria-description “Đang lọc N giá trị” (không dùng aria-pressed: nút đã có aria-expanded). values = filters()[key] ?? []; options (client) = giá trị khác nhau của cột trên TOÀN BỘ rows, bỏ ô trống, gộp giá trị trùng (10 và “10”, hai Date cùng thời điểm), sắp như khi sắp cột (Collator “vi”, numeric) — server: []; setValues(values) ghi filters; clear() bỏ lọc cột; close() đóng và trả tiêu điểm về nút phễu. Cột không required có thêm nút “Ẩn cột” cuối bảng nổi. Esc chỉ đóng bảng nổi (ngăn xếp lớp nổi).',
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
        "Nút riêng trong thanh hàng loạt, đứng trước “Bỏ chọn”. rows chỉ gồm dòng bảng đã từng thấy (trong rows hoặc qua “Chọn tất cả N”); keys là MỌI khoá đang chọn; count = số khoá (số ở “Đã chọn N”) — thao tác theo khoá (xoá, gọi API) dùng keys. buttonSize ('sm' | 'l', Extract<ButtonSize>) là 'l' (48px) khi khối hẹp HOẶC thiết bị cảm ứng (pointer: coarse), 'sm' khi rộng có chuột — đặt [size]=\"size\" để nút cao bằng nút của thanh. Khối hẹp: nút của app nằm một hàng riêng, nhiều nút thì cuộn ngang trong thanh.",
    },
    {
      name: 'olDataTableCardActions',
      type: 'let-row · let-size="buttonSize"',
      description:
        "Thao tác nhanh ở chân thẻ. Máy có chuột (@media (hover: hover)): hiện khi rê chuột lên thẻ hoặc tiêu điểm trong thẻ; màn cảm ứng: luôn hiện. Bấm trong vùng này không phát rowClick. buttonSize 'l' (48px) khi khối hẹp hoặc thiết bị cảm ứng (pointer: coarse), 'sm' khi rộng có chuột.",
    },
  ];
}
