import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { OlButton } from '@edmicro/olkit/button';
import { stripDiacritics } from '@edmicro/olkit/core';
import { OlSelect } from '@edmicro/olkit/select';
import { OlModal } from '@edmicro/olkit/modal';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiEvent,
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { reshapeForMultiple } from '../../../common/doc-playground/reshape-for-multiple';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';

@Component({
  selector: 'app-select-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FormField,
    OlSelect,
    OlButton,
    OlModal,
    DocExampleComponent,
    DocApiTableComponent,
    DocWhenToUseComponent,
    DocVariantMatrixComponent,
    DocPlaygroundComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './select-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectDocComponent {
  readonly floatingSelectHtml = `<ol-select label="Lớp" [options]="options" [floatingLabel]="true" />
<ol-select label="Lớp" [options]="options" [floatingLabel]="true" floatingVariant="filled" />
<ol-select label="Lớp dạy" [options]="options" [multiple]="true" [floatingLabel]="true" floatingVariant="standard" />`;
  readonly floatOptions = [
    { value: '10a1', label: 'Lớp 10A1' },
    { value: '10a2', label: 'Lớp 10A2' },
    { value: '11a1', label: 'Lớp 11A1' },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Chọn môn học', default: '' },
    { name: 'placeholder', type: 'text', value: 'Chọn...', default: 'Chọn...' },
    {
      name: 'size',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
    },
    { name: 'matchTriggerWidth', type: 'boolean', value: true, default: true },
    { name: 'menuClass', type: 'text', value: '', default: '' },
    {
      name: 'state',
      type: 'select',
      options: ['default', 'error', 'success'],
      value: 'default',
      default: 'default',
    },
    {
      name: 'multiple',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Chọn nhiều giá trị',
      twoWayWhen: 'multipleToggle',
    },
    {
      name: 'multipleToggle',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Công tắc "Chọn nhiều" ngay trong ô; bấm là ghi ngược ra multiple',
    },
    {
      name: 'multipleToggleText',
      type: 'text',
      value: 'Chọn nhiều',
      default: 'Chọn nhiều',
      hint: 'aria-label của công tắc',
    },
    {
      name: 'multipleToggleTooltip',
      type: 'text',
      value: 'Bật để chọn nhiều mục cùng lúc',
      default: 'Bật để chọn nhiều mục cùng lúc',
      hint: 'Tooltip khi rê chuột lên công tắc',
    },
    {
      name: 'searchable',
      type: 'boolean',
      value: true,
      default: true,
      hint: 'Hiện ô tìm trong danh sách',
    },
    { name: 'clearable', type: 'boolean', value: true, default: true, hint: 'Hiện nút xoá tất cả' },
    { name: 'loading', type: 'boolean', value: false, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'readonly', type: 'boolean', value: false, default: false },
    { name: 'required', type: 'boolean', value: false, default: false },
    { name: 'showAsterisk', type: 'boolean', value: false, default: false },
    { name: 'leftIcon', type: 'boolean', value: false, default: false },
    { name: 'helperText', type: 'text', value: '', default: '' },
    { name: 'labelKey', type: 'text', value: 'label', default: 'label' },
    { name: 'valueKey', type: 'text', value: 'value', default: 'value' },
    { name: 'groupBy', type: 'text', value: '', default: '', hint: 'Tên khoá để gom nhóm' },
    { name: 'emptyText', type: 'text', value: '', default: '' },
    { name: 'searchPlaceholder', type: 'text', value: 'Tìm kiếm...', default: 'Tìm kiếm...' },
    {
      name: 'maxSelectedItems',
      type: 'number',
      value: 0,
      default: 0,
      hint: 'Trần số mục chọn được; 0 = không giới hạn',
    },
    {
      name: 'hideSelected',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Ẩn mục đã chọn khỏi danh sách',
    },
    {
      name: 'remoteSearch',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Ngừng tự lọc, chỉ phát (search) để nơi gọi tự tìm qua API',
    },
    {
      name: 'minTermLength',
      type: 'number',
      value: 0,
      default: 0,
      hint: 'Số ký tự tối thiểu mới phát (search)',
    },
    {
      name: 'debounceMs',
      type: 'number',
      value: 300,
      default: 300,
      hint: 'Chờ ngừng gõ bao lâu mới phát (search)',
    },
    {
      name: 'typeToSearchText',
      type: 'text',
      value: 'Gõ để tìm kiếm...',
      default: 'Gõ để tìm kiếm...',
    },
    {
      name: 'searchPosition',
      type: 'select',
      options: ['inline', 'panel'],
      value: 'inline',
      default: 'inline',
      hint: 'inline: ô tìm thay chỗ nhãn · panel: ô tìm ở đầu danh sách',
    },
    {
      name: 'triggerIcon',
      type: 'text',
      value: '',
      default: '',
      hint: 'Icon CỐ ĐỊNH của ô đóng — luôn hiện, không đổi theo mục',
    },
    {
      name: 'triggerLabel',
      type: 'text',
      value: '',
      default: '',
      hint: 'Nhãn CỐ ĐỊNH trước giá trị, ví dụ "Khối:"',
    },
    {
      name: 'searchIcon',
      type: 'text',
      value: 'magnifer',
      default: 'magnifer',
      hint: 'Icon đầu ô tìm (chỉ khi searchPosition=panel). Để rỗng thì bỏ icon',
    },
    {
      name: 'searchPrefix',
      type: 'text',
      value: '',
      default: '',
      hint: 'Chữ đầu ô tìm, dùng khi searchIcon rỗng',
    },
    {
      name: 'closeOnSelect',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Đóng danh sách ngay sau khi chọn (bật multiple để thấy rõ)',
    },
    { name: 'floatingLabel', type: 'boolean', value: false, default: false },
    {
      name: 'floatingVariant',
      type: 'select',
      options: ['outlined', 'filled', 'standard'],
      value: 'outlined',
      default: 'outlined',
    },
    {
      name: 'labelPosition',
      type: 'select',
      options: ['top', 'left'],
      value: 'top',
      default: 'top',
    },
    { name: 'labelWidth', type: 'text', value: '', default: '' },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );
  readonly pgValue = signal<unknown>(null);

  /**
   * Control `multiple` / `multipleToggle` của playground đổi thì đưa `pgValue`
   * về đúng dạng: `[(value)]` không qua `writeValue`, nên component không tự
   * bọc giá trị trần (bật `multipleToggle` mà để `'toan'` trần thì ô trống).
   * Công tắc trong ô thì đã tự ghi đúng dạng — `onPgMultipleChange` ghi trước
   * vào `pgState`, nên lần `stateChange` theo sau không thấy `multiple` đổi.
   */
  onPgStateChange(next: Record<string, string | number | boolean>): void {
    const prev = this.pgState();
    this.pgState.set(next);
    if (
      next['multiple'] !== prev['multiple'] ||
      next['multipleToggle'] !== prev['multipleToggle']
    ) {
      this.pgValue.update((v) =>
        reshapeForMultiple(v, {
          multiple: next['multiple'] === true,
          multipleToggle: next['multipleToggle'] === true,
        }),
      );
    }
  }

  /** Công tắc trong ô vừa lật `multiple`: chỉ đồng bộ control, không đụng giá trị. */
  onPgMultipleChange(on: boolean, pg: DocPlaygroundComponent): void {
    this.pgState.update((s) => ({ ...s, multiple: on }));
    pg.setValue('multiple', on);
  }

  readonly pgOptions = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'li' },
    { label: 'Hoá học', value: 'hoa' },
  ];

  readonly matrixSizes = ['sm', 'base', 'lg'];
  readonly matrixStates = ['default', 'error', 'success'];
  readonly stateHints: Record<string, string> = {
    default: 'Chưa xác thực',
    error: 'Chưa chọn hoặc chọn sai',
    success: 'Đã chọn hợp lệ',
  };

  // ── 1. Cơ bản ────────────────────────────────────────────────────
  readonly subject = signal<string>('toan');

  // ── 2. Chọn nhiều ────────────────────────────────────────────────
  readonly multiSubjects = signal<string[]>(['toan', 'li']);

  // ── 2b. Chọn nhiều bật/tắt ───────────────────────────────────────
  readonly switchMultiple = signal(false);
  /**
   * Có `multipleToggle` thì LUÔN là mảng, ở cả hai chế độ. Phải khởi tạo
   * `['toan']`, không phải `'toan'`: `[(value)]` không qua `writeValue` nên
   * giá trị trần không được bọc, ô sẽ hiện trống.
   */
  readonly switchSubjects = signal<string[]>(['toan']);
  readonly switchSubjectsJson = computed(() => JSON.stringify(this.switchSubjects()));

  // ── 2c. Mục "Tất cả" loại trừ ────────────────────────────────────
  readonly allSubjectOptions = [{ label: 'Tất cả môn', value: null }, ...this.pgOptions];
  readonly reportSubjects = signal<(string | null)[]>([null]);
  readonly reportSubjectsJson = computed(() => JSON.stringify(this.reportSubjects()));
  /** Mục bị bỏ ra do luật loại trừ cũng phát `(removed)` — ghi lại để thấy. */
  readonly reportRemoved = signal<string[]>([]);

  onReportRemoved(val: string | null): void {
    const label = this.allSubjectOptions.find((o) => o.value === val)?.label ?? String(val);
    this.reportRemoved.update((log) => [label, ...log].slice(0, 4));
  }

  // ── 3. Gom nhóm ──────────────────────────────────────────────────
  readonly groupedSubject = signal<string>('');
  readonly groupedSubjectOptions = [
    { label: 'Toán 12', value: 'toan', group: 'Tự nhiên' },
    { label: 'Vật lí 12', value: 'li', group: 'Tự nhiên' },
    { label: 'Hoá học 12', value: 'hoa', group: 'Tự nhiên' },
    { label: 'Sinh học 12', value: 'sinh', group: 'Tự nhiên' },
    { label: 'Ngữ văn 12', value: 'van', group: 'Xã hội' },
    { label: 'Lịch sử 12', value: 'su', group: 'Xã hội' },
    { label: 'Địa lí 12', value: 'dia', group: 'Xã hội' },
    { label: 'Tiếng Anh THPT', value: 'anh', group: 'Ngoại ngữ' },
  ];

  // ── 4. Danh sách lớn + virtual scroll ────────────────────────────
  readonly selectedClass = signal<string>('');
  /**
   * 1.000 mục — đủ để thấy khác biệt khi tắt `virtualScroll`. Dựng một lần
   * trong trường, không gọi trong template: hàm trong template chạy lại mỗi
   * lần Angular dò thay đổi.
   */
  readonly largeOptions = Array.from({ length: 1000 }, (_, i) => ({
    label: `Lớp ${Math.floor(i / 20) + 1}A${(i % 20) + 1} — mã ${1000 + i}`,
    value: `lop-${i}`,
  }));

  // ── 5. Tìm từ máy chủ ────────────────────────────────────────────
  readonly selectedTeacher = signal<string>('');
  readonly teacherOptions = signal<{ label: string; value: string }[]>([]);
  readonly teacherLoading = signal(false);
  private searchTimer?: ReturnType<typeof setTimeout>;

  /**
   * Giả lập gọi API. `remoteSearch` đã tự chống dội theo `debounceMs`, nên ở
   * đây chỉ cần giả lập độ trễ mạng — không chống dội lần hai.
   */
  searchTeachers(tuKhoa: string): void {
    clearTimeout(this.searchTimer);
    const q = stripDiacritics(tuKhoa.trim());
    if (!q) {
      this.teacherOptions.set([]);
      this.teacherLoading.set(false);
      return;
    }
    this.teacherLoading.set(true);
    this.searchTimer = setTimeout(() => {
      const teacherPool = [
        'Ngô Hoàng Giang',
        'Trần Minh Nhật',
        'Lê Hoàng Lan',
        'Phạm Thu Hà',
        'Bùi Quang Huy',
        'Đỗ Thị Mai',
      ];
      this.teacherOptions.set(
        teacherPool
          .filter((t) => stripDiacritics(t).includes(q))
          .map((t) => ({ label: t, value: t.toLowerCase().replace(/\s+/g, '-') })),
      );
      this.teacherLoading.set(false);
    }, 600);
  }

  // ── 6. Trong modal (appendTo) ────────────────────────────────────
  readonly modalOpen = signal(false);
  readonly modalSubject = signal<string>('');

  // ── 7. Render tuỳ biến ───────────────────────────────────────────
  readonly assignedTeachers = signal<string[]>(['giang']);
  readonly teacherDetailOptions = [
    {
      label: 'Ngô Hoàng Giang',
      value: 'giang',
      email: 'giang@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/bonnie-green.png',
      mon: 'Toán',
    },
    {
      label: 'Trần Minh Nhật',
      value: 'nhat',
      email: 'nhat@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/neil-sims.png',
      mon: 'Vật lí',
    },
    {
      label: 'Lê Hoàng Lan',
      value: 'lan',
      email: 'lan@onluyen.vn',
      avatar: 'https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/roberta-casas.png',
      mon: 'Ngữ văn',
    },
  ];

  // ── 8. Chip khoá ─────────────────────────────────────────────────
  readonly members = signal<string[]>(['giang', 'nhat']);
  readonly memberOptions = [
    { label: 'Ngô Hoàng Giang (chủ nhiệm)', value: 'giang', locked: true },
    { label: 'Trần Minh Nhật', value: 'nhat' },
    { label: 'Lê Hoàng Lan', value: 'lan' },
    { label: 'Phạm Thu Hà', value: 'ha' },
  ];

  // ── 9. Tạo giá trị mới ───────────────────────────────────────────
  readonly keywordTags = signal<string[]>(['hinh-hoc']);
  readonly tagSuggestions = [
    { label: 'Hình học', value: 'hinh-hoc' },
    { label: 'Đại số', value: 'dai-so' },
    { label: 'Giải tích', value: 'giai-tich' },
  ];

  // ── 10. Đường ngăn nhóm ──────────────────────────────────────────
  readonly separatedSubject = signal<string>('');

  // ── 11. Phần đầu mỗi mục: icon hoặc chữ ──────────────────────────
  readonly iconSubject = signal<string>('toan');
  readonly iconOptions = [
    { label: 'Toán học', value: 'toan', icon: 'lucide:calculator', prefixClass: 'text-fg-brand' },
    { label: 'Vật lí', value: 'li', icon: 'lucide:atom', prefixClass: 'text-fg-purple' },
    {
      label: 'Hoá học',
      value: 'hoa',
      icon: 'lucide:flask-conical',
      prefixClass: 'text-fg-success',
    },
    { label: 'Ngữ văn', value: 'van', icon: 'lucide:book-open', prefixClass: 'text-fg-warning' },
  ];

  readonly prefixedClasses = signal<string[]>(['12a1']);
  readonly prefixedClassOptions = [
    { label: 'Chuyên Toán', value: '12a1', prefix: '12A1' },
    { label: 'Chuyên Lí', value: '12a2', prefix: '12A2' },
    { label: 'Chuyên Văn', value: '12d1', prefix: '12D1' },
    { label: 'Cơ bản', value: '12c1', prefix: '12C1' },
  ];

  // ── 12. Ô tìm trong panel ────────────────────────────────────────
  readonly panelSearchSubject = signal<string>('toan');

  readonly filterIconSubject = signal<string>('');
  readonly filterPrefixSubject = signal<string>('');

  // ── 13. Nhãn cố định trên ô đóng ─────────────────────────────────
  readonly selectedGrade = signal<string>('10');
  readonly gradeOptions = [
    { label: 'Khối 10', value: '10' },
    { label: 'Khối 11', value: '11' },
    { label: 'Khối 12', value: '12' },
  ];

  readonly examDate = signal<string>('');
  readonly dateOptions = [
    { label: '12/09/2026', value: '2026-09-12' },
    { label: '13/09/2026', value: '2026-09-13' },
    { label: '14/09/2026', value: '2026-09-14' },
  ];

  readonly assignee = signal<string>('');
  readonly peopleOptions = [
    { label: 'Ngô Hoàng Giang', value: 'giang' },
    { label: 'Trần Minh Nhật', value: 'nhat' },
    { label: 'Lê Hoàng Lan', value: 'lan' },
  ];

  readonly searchableGrade = signal<string>('10');
  readonly longGradeOptions = [
    { label: 'Khối 10', value: '10' },
    { label: 'Khối 11', value: '11' },
    { label: 'Khối 12', value: '12' },
    { label: 'Ôn thi THPT', value: 'thpt' },
    { label: 'Ôn thi ĐGNL', value: 'dgnl' },
    { label: 'Ôn thi ĐGTD', value: 'dgtd' },
    { label: 'IELTS', value: 'ielts' },
    { label: 'TOEIC', value: 'toeic' },
  ];
  readonly searchableTeacher = signal<string>('giang');

  // ── 14. Theo dõi sự kiện ─────────────────────────────────────────
  readonly trackedSubject = signal<string>('');
  readonly eventLog = signal<string[]>([]);

  logEvent(name: string, data?: unknown): void {
    const time = new Date().toLocaleTimeString('vi-VN');
    const detail = data === undefined ? '' : ` → ${JSON.stringify(data)}`;
    this.eventLog.update((list) => [`${time}  (${name})${detail}`, ...list].slice(0, 6));
  }

  // ── 15. Giá trị set trước khi options tải xong (race condition) ──
  private readonly destroyRef = inject(DestroyRef);
  private examTimer?: ReturnType<typeof setTimeout>;

  /**
   * Model có sẵn `deThi: '2'` NGAY từ đầu — mô phỏng giáo viên mở lại bài
   * làm của học sinh trước khi danh sách đề thi tải xong từ máy chủ.
   */
  readonly examModel = signal({ deThi: '2' });
  readonly examForm = form(this.examModel);
  readonly asyncExamOptions = signal<{ label: string; value: string }[]>([]);
  readonly examLoading = signal(false);

  constructor() {
    this.loadExams();
    this.destroyRef.onDestroy(() => clearTimeout(this.examTimer));
  }

  /**
   * Giả lập gọi API trả `options` SAU khi giá trị form đã có sẵn. Trong lúc
   * `asyncExamOptions` còn rỗng, `getDisplayLabel('2')` không tìm thấy mục khớp
   * nên ô đóng hiện giá trị THÔ `2`. Khi options về, `singleLabel` — một
   * `computed()` đọc lại `options()` — tự tính lại, không cần đụng gì vào
   * `formField`.
   */
  loadExams(): void {
    clearTimeout(this.examTimer);
    this.asyncExamOptions.set([]);
    this.examLoading.set(true);
    this.examTimer = setTimeout(() => {
      this.asyncExamOptions.set([
        { label: 'Đề thi thử THPT lần 1', value: '1' },
        { label: 'Đề thi thử THPT lần 2', value: '2' },
        { label: 'Đề thi thử ĐGNL lần 1', value: '3' },
      ]);
      this.examLoading.set(false);
    }, 1500);
  }

  // ── Mã mẫu ───────────────────────────────────────────────────────
  readonly basicHtml = `<ol-select
  label="Môn học"
  [options]="dsMon"
  [(value)]="monHoc"
  placeholder="Chọn môn..."
/>`;

  readonly basicTs = `readonly monHoc = signal<string>('toan');
readonly dsMon = [
  { label: 'Toán', value: 'toan' },
  { label: 'Ngữ văn', value: 'van' },
];`;

  readonly multipleHtml = `<!-- Chọn nhiều: giá trị là MẢNG, mỗi mục hiện thành một chip -->
<ol-select
  label="Các môn đăng ký"
  [options]="dsMon"
  [(value)]="nhieuMon"
  [multiple]="true"
  [maxSelectedItems]="4"
  [hideSelected]="true"
/>`;

  readonly groupHtml = `<!-- groupBy nhận TÊN KHOÁ trong mỗi mục, không phải hàm -->
<ol-select
  label="Môn theo khối"
  [options]="dsTheoNhom"
  [(value)]="mon"
  groupBy="nhom"
/>`;

  readonly groupTs = `readonly dsTheoNhom = [
  { label: 'Toán 12', value: 'toan', nhom: 'Tự nhiên' },
  { label: 'Ngữ văn 12', value: 'van', nhom: 'Xã hội' },
];`;

  readonly aoHtml = `<!-- virtualScroll: chỉ dựng những dòng đang nhìn thấy -->
<ol-select
  label="Lớp học"
  [options]="dsLon"
  [(value)]="lop"
  [virtualScroll]="true"
  [itemHeight]="40"
  [bufferAmount]="4"
/>`;

  readonly xaHtml = `<!-- remoteSearch: component NGỪNG tự lọc, chỉ phát (search) -->
<ol-select
  label="Giáo viên phụ trách"
  [options]="teachers()"
  [(value)]="teacher"
  [remoteSearch]="true"
  [minTermLength]="2"
  [debounceMs]="300"
  [loading]="loading()"
  (search)="searchTeachers($event)"
/>`;

  readonly xaTs = `private request = 0;

searchTeachers(query: string): void {
  // remoteSearch đã chống dội theo debounceMs, không cần chống dội lần hai.
  // Bỏ câu trả lời CŨ: gõ nhanh thì kết quả của từ khoá trước có thể về sau.
  const id = ++this.request;
  this.loading.set(true);
  this.api.searchTeachers(query).subscribe((list) => {
    if (id !== this.request) return;
    this.teachers.set(list);
    this.loading.set(false);
  });
}`;

  // ── 5b. Tìm kiếm — mẫu đầy đủ ───────────────────────────────────
  readonly searchSubjects = [
    'Toán học',
    'Ngữ văn',
    'Tiếng Anh',
    'Vật lý',
    'Hoá học',
    'Sinh học',
    'Lịch sử',
    'Địa lý',
    'Giáo dục công dân',
    'Tin học',
    'Công nghệ',
    'Âm nhạc',
  ].map((label) => ({ label, value: label }));
  readonly searchSubject = signal<string | null>(null);
  readonly floatSearchOne = signal<string | null>(null);
  readonly floatSearchTwo = signal<string | null>('Ngữ văn');
  readonly floatSearchThree = signal<string | null>(null);
  readonly floatSearchMultiOne = signal<string[]>(['Toán học', 'Vật lý']);
  readonly floatSearchMultiTwo = signal<string[]>([]);
  readonly floatSearchMultiThree = signal<string[]>(['Ngữ văn']);
  readonly floatingSearchHtml = `<!-- Chọn một -->
<ol-select
  label="Môn học"
  [options]="subjects"
  [(value)]="subject"
  [floatingLabel]="true"
  searchPosition="panel"
  searchPlaceholder="Tìm môn học"
/>

<!-- Chọn nhiều, kiểu With background -->
<ol-select
  label="Môn dạy"
  [options]="subjects"
  [(value)]="teaching"
  [multiple]="true"
  [floatingLabel]="true"
  floatingVariant="filled"
  searchPosition="panel"
  searchPlaceholder="Tìm môn học"
/>`;
  readonly floatingSearchTs = `import { Component, signal } from '@angular/core';
import { OlSelect } from '@edmicro/olkit/select';

@Component({
  standalone: true,
  imports: [OlSelect],
  templateUrl: './floating-search-select-demo.component.html'
})
export class FloatingSearchSelectDemoComponent {
  subjects = [
    { label: 'Toán học', value: 'Toán học' },
    { label: 'Ngữ văn', value: 'Ngữ văn' },
    { label: 'Vật lý', value: 'Vật lý' },
  ];
  subject = signal<string | null>(null);
  teaching = signal<string[]>(['Toán học']);
}`;
  readonly searchSubjectPanel = signal<string | null>(null);
  /** Tên lớp chuyên kiểu "10 LÝ - HÓA": gõ theo từ hoặc chữ cái đầu vẫn ra. */
  readonly searchClasses = [
    '10 LÝ - HÓA',
    '10 TOÁN - TIN',
    '10 VĂN - SỬ',
    '11 ANH',
    '12 SONG NGỮ',
    '12 SINH',
  ].map((label) => ({ label, value: label }));
  readonly searchClass = signal<string | null>(null);
  readonly searchNoClass = signal<string | null>(null);

  readonly remoteTeachers = signal<{ label: string; value: string }[]>([]);
  readonly remoteTeacher = signal<string | null>(null);
  readonly remoteLoading = signal(false);
  private remoteRequest = 0;
  private readonly teacherPool = [
    'Đặng Thị Mai',
    'Nguyễn Văn Hùng',
    'Trần Quốc Toản',
    'Lê Thị Hồng',
    'Phạm Minh Đức',
    'Bùi Thanh Hương',
    'Đỗ Văn Nam',
    'Vũ Thị Lan',
  ];
  /**
   * Máy chủ giả, trễ LỆCH theo độ dài từ khoá (350–850ms): câu trả lời của
   * từ khoá trước có thể về SAU câu mới. `remoteRequest` bỏ câu cũ — thiếu nó
   * danh sách nhảy về kết quả cũ.
   */
  searchRemoteTeachers(query: string): void {
    const id = ++this.remoteRequest;
    this.remoteLoading.set(true);
    setTimeout(
      () => {
        if (id !== this.remoteRequest) return;
        const q = stripDiacritics(query.trim());
        const list = q
          ? this.teacherPool.filter((t) => stripDiacritics(t).includes(q))
          : this.teacherPool.slice(0, 5);
        this.remoteTeachers.set(list.map((t) => ({ label: t, value: t })));
        this.remoteLoading.set(false);
      },
      850 - (query.length % 3) * 250,
    );
  }

  readonly searchFullHtml = `<!-- (a) Lọc tại chỗ — gõ không dấu vẫn ra: "van" → Ngữ văn -->
<ol-select label="Môn học" [options]="subjects" [(value)]="subject" placeholder="Chọn môn" />

<!-- (b) Tìm trên máy chủ — Đang tải → kết quả / Không có kết quả -->
<ol-select
  label="Giáo viên"
  [options]="teachers()"
  [(value)]="teacher"
  [remoteSearch]="true"
  [loading]="loading()"
  (search)="searchTeachers($event)"
  (opened)="teachers().length || searchTeachers('')"
  placeholder="Chọn giáo viên"
/>

<!-- (c) Chưa có dữ liệu — emptyText đổi câu mặc định "Chưa có mục nào" -->
<ol-select label="Lớp chủ nhiệm" [options]="[]" emptyText="Chưa có lớp nào" placeholder="Chọn lớp" />

<!-- (d) Ô tìm trong danh sách, ô đóng giữ nhãn đang chọn -->
<ol-select label="Môn học" [options]="subjects" [(value)]="subject" searchPosition="panel" />

<!-- (e) Khớp theo từ / chữ cái đầu: "10 ly hoa" → 10 LÝ - HÓA, "12 sn" → 12 SONG NGỮ -->
<ol-select label="Lớp chuyên" [options]="classes" [(value)]="classId" placeholder="Chọn lớp" />`;

  readonly searchFullTs = `import { Component, inject, signal } from '@angular/core';
import { OlSelect } from '@edmicro/olkit/select';
import { TeacherApi } from './teacher-api';

@Component({
  standalone: true,
  imports: [OlSelect],
  templateUrl: './search-select-demo.component.html'
})
export class SearchSelectDemoComponent {
  private api = inject(TeacherApi);
  subjects = [{ label: 'Toán học', value: 'toan' }, { label: 'Ngữ văn', value: 'van' }];
  subject = signal<string | null>(null);

  classes = [
    { label: '10 LÝ - HÓA', value: '10LH' },
    { label: '10 TOÁN - TIN', value: '10TT' },
    { label: '12 SONG NGỮ', value: '12SN' },
    { label: '12 SINH', value: '12S' },
  ];
  classId = signal<string | null>(null);

  teachers = signal<{ label: string; value: string }[]>([]);
  teacher = signal<string | null>(null);
  loading = signal(false);
  private request = 0;

  searchTeachers(query: string) {
    const id = ++this.request;
    this.loading.set(true);
    this.api.search(query).subscribe((list) => {
      if (id !== this.request) return; // bỏ câu trả lời cũ
      this.teachers.set(list);
      this.loading.set(false);
    });
  }
}`;

  readonly modalHtml = `<!-- appendTo="body": đẩy danh sách ra ngoài modal -->
<ol-modal [(isOpen)]="moModal">
  <ol-select
    label="Môn học"
    [options]="dsMon"
    [(value)]="mon"
    appendTo="body"
  />
</ol-modal>`;

  readonly optionTemplateHtml = `<!-- #optionTemplate: tự vẽ từng dòng, nhận mục qua let-item -->
<ol-select
  label="Giáo viên phụ trách"
  [options]="dsGiaoVien"
  [(value)]="gv"
  [multiple]="true"
>
  <ng-template #optionTemplate let-item>
    <div class="flex items-center gap-3">
      <img [src]="item.avatar" class="w-8 h-8 rounded-full" alt="" />
      <div class="min-w-0">
        <p class="text-sm font-medium text-heading truncate">{{ item.label }}</p>
        <p class="text-xs text-body-subtle truncate">{{ item.email }}</p>
      </div>
    </div>
  </ng-template>
</ol-select>`;

  readonly sukienHtml = `<ol-select
  [options]="dsMon"
  [(value)]="mon"
  (opened)="ghiNhatKy('opened')"
  (closed)="ghiNhatKy('closed')"
  (search)="ghiNhatKy('search', $event)"
  (added)="ghiNhatKy('added', $event)"
  (removed)="ghiNhatKy('removed', $event)"
  (cleared)="ghiNhatKy('cleared')"
  (selectionChange)="ghiNhatKy('selectionChange', $event)"
/>`;

  readonly lockedHtml = `<!-- locked: chip không có nút gỡ, Backspace cũng không gỡ được -->
<ol-select
  label="Thành viên lớp"
  [options]="dsThanhVien"
  [(value)]="thanhVien"
  [multiple]="true"
/>`;

  readonly lockedTs = `readonly dsThanhVien = [
  // \`locked\` KHÁC \`disabled\`: disabled chặn CHỌN, locked cho chọn
  // nhưng không cho bỏ. Nút "xoá tất cả" cũng giữ lại mục khoá.
  { label: 'Ngô Hoàng Giang (chủ nhiệm)', value: 'giang', locked: true },
  { label: 'Trần Minh Nhật', value: 'nhat' },
];`;

  readonly allowCreateHtml = `<!-- allowCreate: gõ tên chưa có rồi Enter, hoặc bấm nút thêm -->
<ol-select
  label="Thẻ từ khoá"
  [options]="dsTheGoiY"
  [(value)]="the"
  [multiple]="true"
  [allowCreate]="true"
  createText='Tạo thẻ "{term}"'
  (added)="themVaoKho($event)"
/>`;

  readonly allowCreateTs = `themVaoKho(gt: string): void {
  // Component KHÔNG tự ghi vào [options] — mảng đó thuộc về nơi gọi.
  // Nghe (added) rồi tự quyết có lưu vào kho thẻ hay không.
  if (!this.dsTheGoiY.some((t) => t.value === gt)) {
    this.luuTheMoi(gt);
  }
}`;

  readonly groupSeparatorHtml = `<!-- groupSeparator: kẻ đường ngăn GIỮA các nhóm, không kẻ trước nhóm đầu -->
<ol-select
  label="Môn theo khối"
  [options]="dsTheoNhom"
  [(value)]="mon"
  groupBy="nhom"
  [groupSeparator]="true"
/>`;

  readonly prefixHtml = `<!-- icon: tên theo OlIconService; prefix: chữ bất kỳ -->
<ol-select label="Môn học" [options]="dsCoIcon" [(value)]="mon" />
<ol-select label="Lớp" [options]="dsLopCoMa" [(value)]="lop" [multiple]="true" />`;

  readonly prefixTs = `readonly dsCoIcon = [
  // icon + màu riêng; prefixClass nhận CLASS, không nhận mã màu —
  // mã màu cứng không đổi theo theme và theo chế độ tối
  { label: 'Toán học', value: 'toan', icon: 'lucide:calculator', prefixClass: 'text-fg-brand' },
];

readonly dsLopCoMa = [
  // prefix là CHỮ: mã lớp, chữ cái đầu, emoji — dùng khi không có icon hợp
  { label: 'Chuyên Toán', value: '12a1', prefix: '12A1' },
];`;

  readonly timPanelHtml = `<!-- searchPosition="panel": ô tìm ở đầu danh sách,
     ô đóng vẫn hiện nhãn đang chọn. Mặc định là "inline". -->
<ol-select
  label="Môn học"
  [options]="dsCoIcon"
  [(value)]="mon"
  searchPosition="panel"
/>

<!-- Ô tìm có icon MẶC ĐỊNH 'magnifer', không cần khai.
     Nó KHÔNG ăn theo icon của mục đang chọn: đây là icon của việc TÌM. -->
<ol-select searchPosition="panel" searchIcon="lucide:list-filter" … />
<ol-select searchPosition="panel" searchIcon="" searchPrefix="Lọc:" … />`;

  readonly triggerLabelHtml = `<!-- triggerLabel: nhãn CỐ ĐỊNH, luôn hiện dù đã chọn hay chưa.
     Chỉ phần giá trị bên phải mới đổi. -->
<ol-select triggerLabel="Khối:" [options]="dsKhoi" [(value)]="khoi" />

<!-- triggerIcon: icon cố định, cùng nguyên tắc -->
<ol-select
  triggerIcon="lucide:calendar"
  triggerLabel="Ngày thi"
  [options]="dsNgay"
  [(value)]="ngay"
  placeholder="Chọn ngày..."
/>`;

  readonly triggerLabelTs = `readonly khoi = signal<string>('10');
readonly dsKhoi = [
  { label: 'Khối 10', value: '10' },
  { label: 'Khối 11', value: '11' },
];

// triggerIcon/triggerLabel KHÁC icon của mục:
//   icon của mục   -> đổi theo mục đang chọn
//   triggerIcon    -> đứng yên, không đổi
// Khai cả hai thì triggerIcon thắng.`;

  readonly triggerLabelSearchHtml = `<!-- Nhãn cố định GHÉP với ô tìm trong panel:
     ô đóng giữ "Khối: Khối 10", ô tìm nằm dưới với icon kính lúp riêng. -->
<ol-select
  triggerLabel="Khối:"
  [options]="dsKhoiDai"
  [(value)]="khoi"
  searchPosition="panel"
  [clearable]="false"
/>

<!-- Ba icon ĐỘC LẬP nhau trong cùng một ô:
       triggerIcon  icon cố định của ô đóng   (lucide:user)
       searchIcon   icon của ô tìm            (magnifer)
       icon của mục icon từng dòng             -->
<ol-select
  triggerIcon="lucide:user"
  triggerLabel="Phụ trách"
  [options]="dsNguoi"
  [(value)]="gv"
  searchPosition="panel"
  searchPlaceholder="Tìm giáo viên..."
/>`;

  readonly raceHtml = `<!-- deThiForm.deThi = '2' có sẵn NGAY, [options] rỗng cho tới khi
     giả lập API trả về sau ~1,5s. Dùng Signal Forms (formField) thay vì
     [(value)] — xem trang /forms mục "Form thật với Signal Forms". -->
<ol-select
  label="Đề thi đã làm gần nhất"
  [options]="dsDeThiAsync()"
  [formField]="deThiForm.deThi"
  [loading]="dangTaiDeThi()"
  placeholder="Chọn đề thi..."
/>
<ol-button (btnClick)="taiDeThi()">Tải lại (giả lập 1,5s)</ol-button>`;

  readonly multipleTs = `import { Component, signal } from '@angular/core';
import { OlSelect } from '@edmicro/olkit/select';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSelect],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly monHoc = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'li' },
    { label: 'Hoá học', value: 'hoa' },
  ];

  // multiple bật thì value là MẢNG, không phải chuỗi
  readonly daChon = signal<string[]>(['toan', 'li']);
}`;

  readonly tatCaHtml = `<!-- Mục "Tất cả môn" mang value: null — LOẠI TRỪ mọi môn khác -->
<ol-select
  label="Lọc bảng điểm thi thử theo môn"
  [options]="dsMon"
  [multiple]="true"
  [(value)]="monLoc"
  (removed)="daBo($event)"
  placeholder="Chọn môn..."
/>

<p>value: {{ monLocJson() }}</p>`;

  readonly tatCaTs = `import { Component, computed, signal } from '@angular/core';
import { OlSelect } from '@edmicro/olkit/select';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSelect],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly dsMon = [
    { label: 'Tất cả môn', value: null },
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
  ];

  // [null] = "Tất cả môn"; [] = chưa chọn gì.
  // Chọn "Tất cả" -> [null]; đang [null] mà chọn Toán -> ['toan'].
  readonly monLoc = signal<(string | null)[]>([null]);
  readonly monLocJson = computed(() => JSON.stringify(this.monLoc()));

  // Mục bị bỏ ra vì luật loại trừ cũng phát (removed).
  daBo(mon: string | null): void {
    console.log('Đã bỏ', mon);
  }
}`;

  readonly multipleToggleHtml = `<!-- Công tắc "Chọn nhiều" (không chữ) nằm TRONG ô, ngay trước nút ✕ / mũi tên ⌄ -->
<ol-select
  label="Môn muốn luyện đề"
  [options]="dsMon"
  [multipleToggle]="true"
  [(multiple)]="chonNhieu"
  [(value)]="monLuyen"
  placeholder="Chọn môn..."
/>

<!-- Giá trị luôn là MẢNG, công tắc chỉ đổi số phần tử -->
<p>multiple: {{ chonNhieu() }}</p>
<p>value: {{ monLuyenJson() }}</p>`;

  readonly multipleToggleTs = `import { Component, computed, signal } from '@angular/core';
import { OlSelect } from '@edmicro/olkit/select';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSelect],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly dsMon = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
  ];

  // Công tắc ghi ngược ra đây qua [(multiple)]
  readonly chonNhieu = signal(false);

  // Có multipleToggle thì value LUÔN là mảng, ở cả hai chế độ:
  // chọn một -> ['toan'] (tối đa một phần tử), chưa chọn / bấm ✕ -> [].
  // Bật công tắc: giữ nguyên mảng. Tắt: giữ mục ĐẦU (['toan', 'van'] -> ['toan']).
  // Khởi tạo bằng mảng: [(value)] không tự bọc giá trị trần 'toan'.
  readonly monLuyen = signal<string[]>(['toan']);
  readonly monLuyenJson = computed(() => JSON.stringify(this.monLuyen()));
}`;

  readonly modalTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlSelect } from '@edmicro/olkit/select'
import { OlModal } from '@edmicro/olkit/modal';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSelect, OlModal, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly monHoc = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
  ];

  readonly moModal = signal(false);
  readonly monDaChon = signal<string>('');
}`;

  readonly sukienTs = `import { Component, signal } from '@angular/core';
import { OlSelect } from '@edmicro/olkit/select';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSelect],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly monHoc = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
  ];

  readonly monDaChon = signal<string>('');
  readonly nhatKy = signal<string[]>([]);

  // Giữ 6 dòng gần nhất, mới nhất lên đầu
  ghiNhatKy(ten: string, data?: unknown): void {
    const gio = new Date().toLocaleTimeString('vi-VN');
    const chiTiet = data === undefined ? '' : \` → \${JSON.stringify(data)}\`;
    this.nhatKy.update((ds) => [\`\${gio}  (\${ten})\${chiTiet}\`, ...ds].slice(0, 6));
  }
}`;

  readonly raceTs = `import { form, FormField } from '@angular/forms/signals';

readonly deThiModel = signal({ deThi: '2' }); // giá trị có SẴN từ đầu
readonly deThiForm = form(this.deThiModel);
readonly dsDeThiAsync = signal<{ label: string; value: string }[]>([]);
readonly dangTaiDeThi = signal(false);

taiDeThi(): void {
  this.dsDeThiAsync.set([]);
  this.dangTaiDeThi.set(true);
  setTimeout(() => {
    // Đến giờ mới có mục value: '2' để khớp — trước đó ô hiện giá trị thô.
    this.dsDeThiAsync.set([
      { label: 'Đề thi thử THPT lần 1', value: '1' },
      { label: 'Đề thi thử THPT lần 2', value: '2' },
      { label: 'Đề thi thử ĐGNL lần 1', value: '3' },
    ]);
    this.dangTaiDeThi.set(false);
  }, 1500);
}`;

  /**
   * Danh sách nhãn DÀI — lý do duy nhất để tắt `matchTriggerWidth`. Nhãn ngắn
   * thì panel rộng bằng ô là vừa đẹp, không cần đụng tới hai input này.
   */
  readonly monHocDaiOptions = [
    { label: 'Khoa học tự nhiên — Vật lí, Hoá học, Sinh học (lớp 10)', value: 'khtn10' },
    { label: 'Khoa học xã hội — Lịch sử, Địa lí, Giáo dục kinh tế và pháp luật', value: 'khxh' },
    { label: 'Toán học và Thống kê — chuyên đề học tập nâng cao', value: 'toan-nc' },
    { label: 'Ngữ văn — chuyên đề đọc hiểu và nghị luận văn học', value: 'van-nc' },
  ];

  readonly menuClassHtml = `<!-- Panel rộng bằng ô (mặc định): nhãn dài bị cắt -->
<ol-select label="Mặc định — panel bằng ô" [options]="monHocDaiOptions" />

<!-- Tắt matchTriggerWidth rồi panel mới nhận được menuClass -->
<ol-select
  label="Panel rộng 24rem"
  [options]="monHocDaiOptions"
  [matchTriggerWidth]="false"
  menuClass="w-96"
/>

<!-- menuClass nhận MỌI lớp Tailwind, không riêng bề rộng.
     Cần tiền tố ! vì panel đã khai sẵn rounded-md và border-default-medium:
     hai lớp cùng thuộc tính thì trình duyệt chọn theo thứ tự luật trong file
     CSS, không theo thứ tự class trên thẻ. -->
<ol-select
  label="Panel bo góc to, viền brand"
  [options]="monHocDaiOptions"
  [matchTriggerWidth]="false"
  menuClass="w-[30rem] !rounded-lg !border-brand"
/>`;

  readonly menuClassTs = `readonly monHocDaiOptions = [
  { label: 'Khoa học tự nhiên — Vật lí, Hoá học, Sinh học (lớp 10)', value: 'khtn10' },
  { label: 'Khoa học xã hội — Lịch sử, Địa lí, Giáo dục kinh tế và pháp luật', value: 'khxh' },
  { label: 'Toán học và Thống kê — chuyên đề học tập nâng cao', value: 'toan-nc' },
  { label: 'Ngữ văn — chuyên đề đọc hiểu và nghị luận văn học', value: 'van-nc' },
];`;

  // ── Bảng API ─────────────────────────────────────────────────────
  readonly apiProps: DocApiProperty[] = [
    {
      name: 'floatingLabel',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Nhãn nổi: label nằm TRONG khung, nổi lên khi focus, có giá trị, mở bảng chọn hoặc trình duyệt tự điền. Xem trang /floating-label.',
    },
    {
      name: 'floatingVariant',
      type: "'outlined' | 'filled' | 'standard'",
      default: "'outlined'",
      description:
        'Kiểu nhãn nổi theo Figma: outlined = Bordered (nhãn đè viền) · filled = With background · standard = Default (chỉ gạch chân).',
    },
    {
      name: 'labelPosition',
      type: "'top' | 'left'",
      default: "'top'",
      description:
        'Vị trí nhãn: top = trên ô · left = cùng hàng, bên trái (form dạng bảng). Nhãn nổi (floatingLabel) thắng.',
    },
    {
      name: 'labelWidth',
      type: 'input<string>',
      default: "''",
      description:
        'Độ rộng cột nhãn khi labelPosition="left" — độ dài CSS bất kỳ: 140px, 10rem, 30%. Bỏ trống = 8rem. Các ô cùng một số thì mép ô thẳng hàng.',
    },
    {
      name: 'value',
      type: 'any',
      default: 'null',
      description:
        'Giá trị đang chọn. Hai chiều: `[(value)]`. Là MẢNG khi bật `multiple` HOẶC `multipleToggle` — có `multipleToggle` thì kể cả đơn chọn cũng là mảng tối đa một phần tử (`[v]`; `[]` là chưa chọn, `[null]` là đã chọn mục "Tất cả" mang `value: null`). Không có cả hai thì là một giá trị, `null` khi chưa chọn.',
    },
    {
      name: 'options',
      type: 'SelectOption[]',
      default: '[]',
      description: 'Danh sách mục. Mỗi mục cần `label` và `value`; `disabled: true` để khoá mục.',
    },
    { name: 'label', type: 'string', default: "''", description: 'Nhãn hiện phía trên ô.' },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description: 'Cỡ ô. Bốn bậc chiều cao dùng chung của họ form: 36/40/48/52px.',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Trạng thái xác thực, đổi màu viền và chữ trợ giúp.',
    },
    {
      name: 'helperText',
      type: 'string',
      default: "''",
      description: 'Dòng chữ nhỏ dưới ô.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Đánh dấu bắt buộc cho trình đọc màn hình.',
    },
    {
      name: 'showAsterisk',
      type: 'boolean',
      default: 'false',
      description: 'Hiện dấu * cạnh nhãn.',
    },
    {
      name: 'leftIcon',
      type: 'boolean',
      default: 'false',
      description: 'Chừa chỗ cho icon bên trái ô.',
    },
    {
      name: 'id',
      type: 'string',
      default: "''",
      description: 'Id của ô. Bỏ trống thì component tự sinh.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Khoá ô. Là `model()` để `setDisabledState()` của Reactive Forms ghi được.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Chọn...'",
      description: 'Chữ mờ khi chưa chọn gì.',
    },
    {
      name: 'multiple',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Cho chọn nhiều. `value` là mảng, mỗi mục hiện thành một chip. Mục có giá trị rỗng (thường là "Tất cả", `value: null`) LOẠI TRỪ các mục khác: chọn nó thì giá trị thành `[null]` (mọi mục khác bị bỏ, kể cả mục `locked`); đang có nó mà chọn một mục thường thì nó bị bỏ (`[null]` → `[\'toan\']`); bấm lại "Tất cả" khi đang `[null]` thì về `[]`. Mục bị bỏ vì luật này cũng phát `(removed)`. Hai chiều: `[(multiple)]` — công tắc `multipleToggle` ghi ngược ra đây; `[multiple]="x"` vẫn chạy như cũ. Không có `multipleToggle` mà tự đổi `[multiple]` bằng mã thì component KHÔNG đổi dạng `value` — tự ghi giá trị đúng kiểu (mảng khi bật, một giá trị hoặc `null` khi tắt).',
    },
    {
      name: 'multipleToggle',
      type: 'boolean',
      default: 'false',
      description:
        "Hiện một công tắc nhỏ không chữ NGAY TRONG Ô — sau giá trị / placeholder / chip, trước nút ✕ / mũi tên ⌄ — để người dùng tự bật/tắt đa chọn. Bấm công tắc không mở hay đóng danh sách (đổi được cả khi danh sách đóng); Tab tới được, Space / Enter để bật/tắt. Có input này thì `value` / giá trị form LUÔN là MẢNG ở cả hai chế độ, nên form chỉ cần khai một kiểu mảng. Đơn chọn: tối đa một phần tử — chọn ghi `[v]` (cả mục \"Tất cả\" `value: null` → `[null]`), nút ✕ ghi `[]`. Bật công tắc: giữ nguyên mảng, danh sách giữ mở. Tắt: chỉ giữ mục ĐẦU (`[a, b]` → `[a]`), lần chọn kế tiếp đóng danh sách. Form ghi vào giá trị trần cũng được: rỗng → `[]`, `v` → `[v]`; đơn chọn mà ghi mảng thì cắt còn phần tử đầu. Riêng `[(value)]` không qua form nên phải tự khởi tạo bằng mảng (`['toan']`, không phải `'toan'`). Dùng kèm `[(multiple)]` để biết chế độ hiện tại.",
    },
    {
      name: 'multipleToggleText',
      type: 'string',
      default: "'Chọn nhiều'",
      description:
        '`aria-label` của công tắc `multipleToggle` — không hiện thành chữ trên giao diện, chỉ để trình đọc màn hình đọc.',
    },
    {
      name: 'multipleToggleTooltip',
      type: 'string',
      default: "'Bật để chọn nhiều mục cùng lúc'",
      description: 'Tooltip hiện khi rê chuột lên công tắc.',
    },
    {
      name: 'searchable',
      type: 'boolean',
      default: 'true',
      description: 'Hiện ô tìm trong danh sách khi mở.',
    },
    {
      name: 'clearable',
      type: 'boolean',
      default: 'true',
      description: 'Hiện nút xoá tất cả khi đã có giá trị.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Đang chờ API: danh sách hiện khung xương 3 thanh (Figma Đang tải), ô đóng hiện vòng quay. Không báo "không tìm thấy" trong lúc chờ.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'Xem được, không mở được danh sách. Khác `disabled` ở chỗ vẫn nhận focus.',
    },
    {
      name: 'labelKey',
      type: 'string',
      default: "'label'",
      description: 'Tên khoá lấy chữ hiển thị, khi dữ liệu không dùng `label`.',
    },
    {
      name: 'valueKey',
      type: 'string',
      default: "'value'",
      description: 'Tên khoá lấy giá trị, khi dữ liệu không dùng `value`.',
    },
    {
      name: 'groupBy',
      type: 'string',
      default: "''",
      description: 'Tên KHOÁ để gom nhóm (không phải hàm). Bỏ trống thì không gom.',
    },
    {
      name: 'emptyText',
      type: 'string',
      default: "''",
      description:
        'Tiêu đề khi danh sách rỗng. Bỏ trống thì theo Figma: có từ khoá → Không tìm thấy “…”, chưa có mục nào → Chưa có mục nào.',
    },
    {
      name: 'searchPlaceholder',
      type: 'string',
      default: "'Tìm kiếm...'",
      description: 'Chữ mờ trong ô tìm.',
    },
    {
      name: 'searchFn',
      type: 'OlSearchFn | null',
      default: 'null',
      description:
        'Hàm so khớp tự viết `(option, query) => boolean`, thay HẲN bộ lọc mặc định; `query` là chữ người dùng gõ, đã `trim()`, CHƯA bỏ dấu. `null` = bộ mặc định `matchesSearch` (cùng kiểu `OlSearchFn`, từ `@edmicro/olkit/core`) chạy trên nhãn và `subLabel`: bỏ dấu, không phân biệt hoa thường, khớp tiền tố từng từ bỏ qua dấu câu và chữ cái đầu của các từ liền nhau — gõ "10 ly hoa" ra 10 LÝ - HÓA, "12 sn" ra 12 SONG NGỮ. Bị bỏ qua khi bật `remoteSearch`.',
    },
    {
      name: 'appendTo',
      type: "'body' | null",
      default: '"body"',
      description:
        '**Mặc định `"body"`** — lớp nổi treo thẳng vào `<body>` nên không bị modal/drawer/bảng có `overflow: hidden` cắt. Đặt `null` để quay về cây DOM của component: cần khi CSS của bạn nhắm vào panel qua cây DOM.',
    },
    {
      name: 'maxSelectedItems',
      type: 'number',
      default: '0',
      description: 'Trần số mục chọn được khi `multiple`. `0` là không giới hạn.',
    },
    {
      name: 'closeOnSelect',
      type: 'boolean | null',
      default: 'null',
      description:
        'Chọn xong có đóng danh sách không. `null` = tự quyết: đóng khi chọn một, giữ mở khi `multiple`.',
    },
    {
      name: 'hideSelected',
      type: 'boolean',
      default: 'false',
      description: 'Ẩn mục đã chọn khỏi danh sách thay vì đánh dấu.',
    },
    {
      name: 'remoteSearch',
      type: 'boolean',
      default: 'false',
      description: 'Component NGỪNG tự lọc, chỉ phát `(search)` để nơi gọi tự tìm qua API.',
    },
    {
      name: 'minTermLength',
      type: 'number',
      default: '0',
      description: 'Số ký tự tối thiểu mới phát `(search)`.',
    },
    {
      name: 'debounceMs',
      type: 'number',
      default: '300',
      description: 'Chờ ngừng gõ bao lâu (ms) mới phát `(search)`.',
    },
    {
      name: 'typeToSearchText',
      type: 'string',
      default: "'Gõ để tìm kiếm...'",
      description: 'Chữ hiện khi `remoteSearch` bật mà chưa gõ đủ `minTermLength`.',
    },
    {
      name: 'allowCreate',
      type: 'boolean',
      default: 'false',
      description:
        'Cho tạo giá trị chưa có trong `options`: gõ rồi Enter, hoặc bấm nút thêm. Component KHÔNG tự sửa `options` — nghe `(added)` để tự lưu.',
    },
    {
      name: 'createText',
      type: 'string',
      default: "'Thêm mới: {term}'",
      description: 'Mẫu chữ trên nút tạo mới. `{term}` thay bằng chữ đang gõ.',
    },
    {
      name: 'groupSeparator',
      type: 'boolean',
      default: 'false',
      description:
        'Kẻ đường ngăn giữa các nhóm. Chỉ có nghĩa khi `groupBy` bật; không kẻ trước nhóm đầu.',
    },
    {
      name: 'searchPosition',
      type: "'inline' | 'panel'",
      default: "'inline'",
      description:
        '`inline` đặt ô tìm thay chỗ nhãn trên ô đóng (mặc định). `panel` đặt ô tìm ở đầu danh sách, ô đóng vẫn hiện nhãn đang chọn.',
    },
    {
      name: 'triggerIcon',
      type: 'string',
      default: "''",
      description:
        'Icon CỐ ĐỊNH của ô đóng — luôn hiện dù đã chọn hay chưa. Khác `icon` của mục (cái đó đổi theo mục đang chọn). Khai cả hai thì `triggerIcon` thắng.',
    },
    {
      name: 'triggerLabel',
      type: 'string',
      default: "''",
      description:
        'Nhãn CỐ ĐỊNH đứng trước giá trị trong ô đóng, ví dụ `Khối:`. Luôn hiện như `triggerIcon`; chỉ phần giá trị bên phải mới đổi.',
    },
    {
      name: 'searchIcon',
      type: 'string',
      default: "'magnifer'",
      description:
        'Icon đứng đầu ô tìm khi `searchPosition="panel"`. KHÔNG ăn theo `icon` của mục đang chọn — đây là icon của việc TÌM. Đặt `""` để bỏ hẳn.',
    },
    {
      name: 'searchPrefix',
      type: 'string',
      default: "''",
      description:
        'Chữ đứng đầu ô tìm, dùng thay `searchIcon` khi muốn nhãn văn bản (`Lọc:`). Bỏ qua nếu `searchIcon` còn giá trị.',
    },
    {
      name: 'virtualScroll',
      type: 'boolean',
      default: 'false',
      description: 'Chỉ dựng những dòng đang nhìn thấy. Bật khi danh sách từ vài trăm mục.',
    },
    {
      name: 'itemHeight',
      type: 'number',
      default: '40',
      description: 'Chiều cao mỗi dòng (px) khi `virtualScroll`. Sai số này là danh sách nhảy.',
    },
    {
      name: 'bufferAmount',
      type: 'number',
      default: '4',
      description: 'Số dòng dựng thừa trên/dưới vùng nhìn, để cuộn không thấy khoảng trắng.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "''",
      description:
        'Tên trợ năng khi KHÔNG có `label`. Có `label` thì combobox đã trỏ vào nhãn bằng `aria-labelledby`.',
    },
    {
      name: 'menuClass',
      type: 'input<string>',
      default: "''",
      description:
        'Lớp Tailwind cho panel thả xuống. Chỉ có tác dụng khi matchTriggerWidth tắt — bề rộng đặt bằng style inline nên thắng mọi lớp.',
    },
    {
      name: 'matchTriggerWidth',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Panel rộng đúng bằng ô neo. Tắt khi nội dung cần rộng hơn ô: nhãn dài, hai cột, hoặc nội dung tuỳ biến.',
    },
  ];

  readonly apiEvents: DocApiEvent[] = [
    { name: 'search', type: 'string', description: 'Người dùng gõ vào ô tìm (đã chống dội).' },
    { name: 'opened', type: 'void', description: 'Danh sách vừa mở.' },
    { name: 'closed', type: 'void', description: 'Danh sách vừa đóng.' },
    { name: 'cleared', type: 'void', description: 'Vừa bấm nút xoá tất cả.' },
    { name: 'added', type: 'any', description: 'Vừa thêm một mục (chỉ khi `multiple`).' },
    {
      name: 'removed',
      type: 'any',
      description:
        'Vừa bỏ một mục (chỉ khi `multiple`). Cũng phát cho từng mục bị bỏ ra vì luật loại trừ của mục "Tất cả" (`value: null`).',
    },
    {
      name: 'selectionChange',
      type: 'any',
      description: 'Giá trị vừa đổi. Dùng khi không muốn bind hai chiều.',
    },
    {
      name: 'multipleChange',
      type: 'boolean',
      description:
        'Sinh từ model `multiple` — "nửa sau" của `[(multiple)]`. Phát khi người dùng bấm công tắc `multipleToggle`.',
    },
  ];
}
