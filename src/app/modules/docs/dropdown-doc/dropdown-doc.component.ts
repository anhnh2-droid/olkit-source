import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { stripDiacritics } from '@edmicro/olkit/core';
import { OlDatepicker, OlDateRangePicker, type DateRange } from '@edmicro/olkit/datepicker';
import {
  OlDropdown,
  OlDropdownItem,
  OlDropdownHeader,
  OlDropdownSearch,
  OlDropdownState,
} from '@edmicro/olkit/dropdown';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlInputCounter } from '@edmicro/olkit/forms-input-counter';
import { OlRadio } from '@edmicro/olkit/radio';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlToggle } from '@edmicro/olkit/forms-toggle';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_bold,
  lucide_book_open,
  lucide_chart_pie,
  lucide_chevron_down,
  lucide_cog,
  lucide_credit_card,
  lucide_delete,
  lucide_earth,
  lucide_headphones,
  lucide_info,
  lucide_list,
  lucide_mail,
  lucide_pen,
  lucide_plus,
  lucide_rocket,
  lucide_settings,
  lucide_x,
} from '@edmicro/olkit-icons/lucide';
import { solar_copy_linear } from '@edmicro/olkit-icons/solar';
import { mynaui_dots_vertical } from '@edmicro/olkit-icons/mynaui';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiMethod,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/** Tìm không dấu: "ha" khớp "Hà", "dang" khớp "Đặng". */
const matches = (text: string, query: string) =>
  stripDiacritics(text).includes(stripDiacritics(query.trim()));

const MEMBERS = [
  { initials: 'TB', name: 'Trần Gia Bảo' },
  { initials: 'TH', name: 'Phạm Thu Hà' },
  { initials: 'NG', name: 'Ngô Hoàng Giang' },
  { initials: 'DL', name: 'Đỗ Khánh Linh' },
  { initials: 'MA', name: 'Nguyễn Minh Anh' },
  { initials: 'PT', name: 'Lê Phương Trang' },
  { initials: 'QH', name: 'Vũ Quang Huy' },
  { initials: 'TN', name: 'Hoàng Thảo Nhi' },
];
const SUBJECTS = [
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
];
const TEACHERS = [
  'Đặng Thị Mai',
  'Nguyễn Văn Hùng',
  'Trần Quốc Toản',
  'Lê Thị Hồng',
  'Phạm Minh Đức',
  'Bùi Thanh Hương',
  'Đỗ Văn Nam',
  'Vũ Thị Lan',
];

@Component({
  selector: 'app-dropdown-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlDropdown,
    OlDropdownItem,
    OlDropdownHeader,
    OlButton,
    OlIcon,
    OlAvatar,
    OlBadge,
    OlToggle,
    OlCheckbox,
    OlRadio,
    OlDatepicker,
    OlDateRangePicker,
    OlSelect,
    OlInputCounter,
    OlDropdownSearch,
    OlDropdownState,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './dropdown-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_bold,
      lucide_book_open,
      lucide_chart_pie,
      lucide_chevron_down,
      lucide_cog,
      lucide_credit_card,
      lucide_delete,
      lucide_earth,
      lucide_headphones,
      lucide_info,
      lucide_list,
      lucide_mail,
      lucide_pen,
      lucide_plus,
      lucide_rocket,
      lucide_settings,
      lucide_x,
      solar_copy_linear,
      mynaui_dots_vertical,
    }),
  ],
})
export class DropdownDocComponent {
  // ── Tìm kiếm trong menu (ol-dropdown-search + ol-dropdown-state) ──
  // 7. Chọn nhiều thành viên — lọc tại chỗ, không đóng khi chọn.
  readonly memberQuery = signal('');
  readonly memberPicked = signal<string[]>(['Ngô Hoàng Giang', 'Đỗ Khánh Linh']);
  readonly members = computed(() => MEMBERS.filter((m) => matches(m.name, this.memberQuery())));
  toggleMember(name: string): void {
    this.memberPicked.update((list) =>
      list.includes(name) ? list.filter((n) => n !== name) : [...list, name],
    );
  }

  // 8. Danh sách cuộn — ô tìm ghim trên đỉnh.
  readonly scrollQuery = signal('');
  readonly scrollMembers = computed(() =>
    MEMBERS.filter((m) => matches(m.name, this.scrollQuery())),
  );

  // Mẫu đầy đủ — (a) lọc tại chỗ.
  readonly subjectQuery = signal('');
  readonly subject = signal('Ngữ văn');
  readonly subjects = computed(() => SUBJECTS.filter((s) => matches(s, this.subjectQuery())));

  // Mẫu đầy đủ — (b) tìm trên máy chủ: Đang tải → có kết quả / không có kết quả.
  readonly teacherQuery = signal('');
  readonly teacherLoading = signal(false);
  readonly teachers = signal<string[]>(TEACHERS.slice(0, 5));
  readonly teacher = signal('');
  private teacherRequest = 0;
  /**
   * Trễ LỆCH theo độ dài từ khoá (400–900ms): gõ nhanh "ng" rồi "ngu" thì câu
   * trả lời cũ có thể về SAU câu mới. `teacherRequest` bỏ câu trả lời cũ —
   * thiếu nó danh sách nhảy về kết quả của từ khoá trước.
   */
  searchTeachers(query: string): void {
    this.teacherQuery.set(query);
    const request = ++this.teacherRequest;
    this.teacherLoading.set(true);
    setTimeout(
      () => {
        if (request !== this.teacherRequest) return;
        this.teachers.set(
          query.trim() ? TEACHERS.filter((t) => matches(t, query)) : TEACHERS.slice(0, 5),
        );
        this.teacherLoading.set(false);
      },
      900 - (query.length % 3) * 250,
    );
  }

  // Mẫu đầy đủ — (d) giữ từ khoá khi đóng, không tự focus.
  readonly keepQuery = signal('');
  readonly keptSubjects = computed(() => SUBJECTS.filter((s) => matches(s, this.keepQuery())));

  // Mẫu đầy đủ — (c) chưa có dữ liệu.
  readonly emptyQuery = signal('');

  // ── Sự kiện mở/đóng + slot triggerIcon + mục đang chọn ───────────
  readonly classes = signal<string[]>([]);
  readonly loadingClasses = signal<boolean>(false);
  readonly selectedClass = signal<string>('');
  readonly openCount = signal<number>(0);
  private classesLoaded = false;

  /**
   * Tải danh sách LƯỜI — chỉ ở lần mở đầu tiên.
   *
   * Đây là lý do chính người ta cần `(opened)`: một trang có mười dropdown mà
   * tải sẵn cả mười là mười lượt gọi mạng cho thứ người dùng có thể không bao
   * giờ mở. Cờ `classesLoaded` chặn lần hai — không có nó thì mỗi lần mở lại
   * gọi lại, và danh sách nhấp nháy "Đang tải…" dù dữ liệu đã có.
   */
  loadClasses(): void {
    if (this.classesLoaded) return;
    this.classesLoaded = true;
    this.loadingClasses.set(true);
    setTimeout(() => {
      this.classes.set(['12A1', '12A2', '12A3', '11B1']);
      this.loadingClasses.set(false);
    }, 500);
  }

  readonly lifecycleHtml = `<ol-dropdown label="Chọn lớp" (opened)="loadClasses()" (closed)="onClosed()">
  <!-- Slot [triggerIcon] cắm icon vào nút MẶC ĐỊNH của dropdown.
       Không dùng được với slot [trigger] — lúc đó nút là của bạn. -->
  <ol-icon triggerIcon name="users-group-rounded" size="sm" />

  @if (loading()) {
    <div class="px-3 py-2 text-sm text-body-subtle">Đang tải…</div>
  } @else {
    @for (lop of classes(); track lop) {
      <ol-dropdown-item [active]="lop === selected()" (itemClick)="selected.set(lop)">
        {{ lop }}
      </ol-dropdown-item>
    }
  }
</ol-dropdown>`;

  readonly lifecycleTs = `private loaded = false;

// Chỉ tải ở lần mở ĐẦU TIÊN. Không có cờ chặn thì mỗi lần mở lại gọi lại,
// và danh sách nhấp nháy "Đang tải…" dù dữ liệu đã có.
loadClasses(): void {
  if (this.loaded) return;
  this.loaded = true;
  this.loading.set(true);
  this.api.getClasses().subscribe((ds) => {
    this.classes.set(ds);
    this.loading.set(false);
  });
}`;

  /**
   * `autoClose` kiểu là `boolean | 'inside' | 'outside'` — bốn giá trị dùng
   * được chứ không phải hai. Playground dùng `select` với chuỗi rồi quy đổi
   * trong template, vì control `boolean` không biểu diễn được bốn nhánh.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Menu thao tác', default: '' },
    {
      name: 'placement',
      type: 'select',
      options: [
        'bottom-start',
        'bottom',
        'bottom-end',
        'top-start',
        'top',
        'top-end',
        'left',
        'right',
        'right-start',
        'right-end',
        'left-start',
        'left-end',
      ],
      value: 'bottom-start',
      default: 'bottom-start',
    },
    { name: 'offset', type: 'number', value: 8, default: 8 },
    {
      name: 'trigger',
      type: 'select',
      options: ['click', 'hover', 'context'],
      value: 'click',
      default: 'click',
      hint: 'context = chuột phải',
    },
    {
      name: 'displayMode',
      type: 'select',
      options: ['vertical', 'horizontal'],
      value: 'vertical',
      default: 'vertical',
      hint: 'horizontal = mục xếp thành hàng ngang trong menu.',
    },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'isOpen', type: 'boolean', value: false, default: false },
    { name: 'autoClose', type: 'boolean', value: true, default: true },
    { name: 'triggerClass', type: 'text', value: '', default: '' },
    { name: 'menuClass', type: 'text', value: '', default: '' },
    {
      name: 'appendTo',
      type: 'select',
      options: ['body', ''],
      value: 'body',
      default: 'body',
      hint: "Mặc định 'body' — lớp nổi treo ra ngoài nên không bị khung cắt. Để rỗng để giữ trong cây DOM của component.",
    },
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

  readonly matrixPlacements = [
    'bottom-start',
    'bottom',
    'bottom-end',
    'top-start',
    'top',
    'top-end',
    'left',
    'right',
  ];
  readonly matrixTriggers = ['click', 'hover', 'context'];

  readonly triggerHints: Record<string, string> = {
    click: 'Bấm để mở — mặc định',
    hover: 'Di chuột để mở, có độ trễ mở/đóng',
    context: 'Chuột phải để mở, neo tại con trỏ',
  };

  // Demo states
  readonly isDarkMode = signal<boolean>(false);
  readonly selectedRadio = signal<string>('business');
  readonly notifyToggle = signal<boolean>(true);
  readonly auth2FaToggle = signal<boolean>(true);
  readonly rememberDeviceToggle = signal<boolean>(true);
  readonly requirePasswordToggle = signal<boolean>(false);
  readonly newsletterToggle = signal<boolean>(false);

  // Checkbox settings
  readonly rememberLogin = signal<boolean>(true);
  readonly savePassword = signal<boolean>(true);
  readonly emailNotify = signal<boolean>(false);

  // Counter signals for number inputs demo
  readonly adultCount = signal<number>(1);
  readonly childCount = signal<number>(4);
  readonly infantCount = signal<number>(0);

  // User search signal
  readonly selectedUsers = signal<string[]>(['Ngô Hoàng Giang', 'Đỗ Khánh Linh']);

  // Selected language
  readonly selectedLanguage = signal<string>('de');

  // Selected collection
  readonly selectedCollection = signal<string>('advanced');

  // Selected subject
  readonly selectedSubject = signal<string>('van');

  // Date range signals for datepicker
  readonly filterDateFrom = signal<Date | null>(new Date(2026, 10, 1));
  readonly filterDateTo = signal<Date | null>(new Date(2026, 10, 30));

  // Form selects
  readonly selectedLevel = signal<string>('thpt');
  readonly selectedYear = signal<string>('2026-2027');

  readonly levelOptions: SelectOption[] = [
    { label: 'Trung học cơ sở', value: 'thcs' },
    { label: 'Trung học phổ thông', value: 'thpt' },
    { label: 'Đại học & Cao đẳng', value: 'daihoc' },
  ];

  readonly yearOptions: SelectOption[] = [
    { label: '2025 - 2026', value: '2025-2026' },
    { label: '2026 - 2027', value: '2026-2027' },
    { label: '2027 - 2028', value: '2027-2028' },
  ];

  // 17b. Bộ lọc nâng cao — sửa trong panel là bản nháp, bấm Áp dụng mới lọc thật.
  readonly examFilterRange = signal<DateRange | null>(null);
  readonly examFilterLevel = signal<string | null>(null);
  readonly appliedExamFilter = signal<{ range: DateRange | null; level: string | null } | null>(
    null,
  );

  readonly appliedExamFilterText = computed(() => {
    const filter = this.appliedExamFilter();
    if (!filter) return 'Chưa áp dụng bộ lọc — đang hiện toàn bộ đề thi thử.';

    const [from, to] = filter.range ?? [null, null];
    const day = (d: Date | null) => (d ? d.toLocaleDateString('vi-VN') : '…');
    const time = from || to ? `${day(from)} – ${day(to)}` : 'Mọi ngày thi';
    const level = this.levelOptions.find((o) => o.value === filter.level)?.label ?? 'Mọi cấp học';
    return `Đang lọc: ${time} · ${level}`;
  });

  applyExamFilter(): void {
    this.appliedExamFilter.set({ range: this.examFilterRange(), level: this.examFilterLevel() });
  }

  clearExamFilter(): void {
    this.examFilterRange.set(null);
    this.examFilterLevel.set(null);
    this.appliedExamFilter.set(null);
  }

  // 1. Default Dropdown
  readonly defaultHtml = `<ol-dropdown label="Menu thao tác">
  <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" href="#profile" />
  <ol-dropdown-item icon="cog" label="Cài đặt tài khoản" href="#settings" />
  <ol-dropdown-item icon="lock" label="Đổi mật khẩu" href="#security" />
  <ol-dropdown-item icon="bell" label="Thông báo" href="#notifications" />
  <ol-dropdown-item icon="question-circle" label="Trung tâm trợ giúp" href="#help" />
  <div class="my-1 border-t border-default"></div>
  <ol-dropdown-item icon="arrow-right" label="Đăng xuất" [danger]="true" (itemClick)="onLogout()" />
</ol-dropdown>`;

  readonly defaultTs = `import { Component } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';

@Component({
  selector: 'app-default-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlDropdownItem],
  templateUrl: './default-dropdown-demo.component.html'
})
export class DefaultDropdownDemoComponent {
  onLogout(): void {
    console.log('Đăng xuất khỏi hệ thống');
  }
}`;

  // 2. User Profile Dropdown
  readonly userProfileHtml = `<ol-dropdown label="Tài khoản cá nhân" menuClass="w-72">
  <!-- Header Profile Card -->
  <div class="p-3 bg-neutral-secondary/80 rounded-md mb-1 flex items-center justify-between gap-3">
    <div class="flex items-center gap-2.5 min-w-0">
      <ol-avatar text="MA" size="sm" class="shrink-0" />
      <div class="min-w-0">
        <div class="text-sm font-semibold text-heading truncate">Nguyễn Minh Anh</div>
        <div class="text-xs text-body-subtle truncate">giaovien@onluyen.vn</div>
      </div>
    </div>
    <ol-badge color="brand" size="sm">Cơ bản</ol-badge>
  </div>

  <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" href="#profile" />
  <ol-dropdown-item icon="cog" label="Cài đặt tài khoản" href="#settings" />
  <ol-dropdown-item icon="lock" label="Bảo mật & Mật khẩu" href="#security" />
  <ol-dropdown-item icon="bell" label="Cài đặt thông báo" href="#notifications" />
  <ol-dropdown-item icon="question-circle" label="Trung tâm trợ giúp" href="#help" />

  <!-- Dark Mode Switch -->
  <div class="flex items-center justify-between px-3 py-2 text-sm text-body">
    <div class="flex items-center gap-2.5">
      <ol-icon name="moon" size="sm" class="text-body-subtle" />
      <span>Nền tối</span>
    </div>
    <ol-toggle [(checked)]="isDarkMode" />
  </div>

  <div class="my-1 border-t border-default"></div>

  <!-- PRO Upgrade CTA -->
  <ol-dropdown-item icon="rocket" label="Nâng cấp PRO" href="#upgrade" class="text-fg-brand font-semibold" />
  <ol-dropdown-item icon="arrow-right" label="Đăng xuất" [danger]="true" (itemClick)="onLogout()" />
</ol-dropdown>`;

  readonly userProfileTs = `import { Component, signal } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlBadge } from '@edmicro/olkit/badge'
import { OlDropdown } from '@edmicro/olkit/dropdown'
import { OlToggle } from '@edmicro/olkit/forms-toggle';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-user-profile-dropdown-demo',
  standalone: true,
  imports: [
    OlDropdown,
    OlDropdownItem,
    OlAvatar,
    OlBadge,
    OlToggle,
    OlIcon
  ],
  templateUrl: './user-profile-dropdown-demo.component.html'
})
export class UserProfileDropdownDemoComponent {
  readonly isDarkMode = signal<boolean>(false);

  onLogout(): void {
    console.log('Đã đăng xuất');
  }
}`;

  // 3. With Shortcuts & Submenu
  readonly shortcutsHtml = `<ol-dropdown label="Định dạng văn bản" menuClass="w-56">
  <ol-dropdown-item icon="letter-bold" label="Đậm" kbd="⌘B" />
  <ol-dropdown-item icon="letter" label="Nghiêng" kbd="⌘I" />
  <ol-dropdown-item icon="letter" label="Gạch chân" kbd="⌘U" />
  <ol-dropdown-item icon="letter" label="Gạch ngang" kbd="⌘X" />
  <ol-dropdown-item icon="link" label="Tạo liên kết" kbd="⌘K" />

  <div class="my-1 border-t border-default"></div>

  <ol-dropdown-item icon="list" label="Danh sách số" kbd="⌘8" [selected]="true" />
  <ol-dropdown-item icon="list" label="Danh sách chấm" kbd="⌘7" />

  <div class="my-1 border-t border-default"></div>

  <ol-dropdown-item icon="document-text" label="Phông chữ" suffixIcon="chevron-right" />
  <ol-dropdown-item icon="document-text" label="Cỡ chữ" suffixIcon="chevron-right" />
  <ol-dropdown-item icon="palette" label="Màu chữ" suffixIcon="chevron-right" />
</ol-dropdown>`;

  readonly shortcutsTs = `import { Component } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';

@Component({
  selector: 'app-shortcuts-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlDropdownItem],
  templateUrl: './shortcuts-dropdown-demo.component.html'
})
export class ShortcutsDropdownDemoComponent {}`;

  // 4. With Radio Input
  readonly radioHtml = `<ol-dropdown label="Loại tổ chức" menuClass="w-56">
  <div class="space-y-0.5">
    <div
      (click)="selectedRadio.set('personal')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors ' +
        (selectedRadio() === 'personal' ? 'bg-brand-softer text-fg-brand font-semibold' : 'hover:bg-neutral-secondary text-body')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'personal'" />
        <span class="text-sm">Cá nhân</span>
      </div>
      <span class="text-xs text-body-subtle">(456)</span>
    </div>

    <div
      (click)="selectedRadio.set('school')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors ' +
        (selectedRadio() === 'school' ? 'bg-brand-softer text-fg-brand font-semibold' : 'hover:bg-neutral-secondary text-body')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'school'" />
        <span class="text-sm">Nhà trường</span>
      </div>
      <span class="text-xs text-body-subtle">(53)</span>
    </div>

    <div
      (click)="selectedRadio.set('business')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors ' +
        (selectedRadio() === 'business' ? 'bg-brand-softer text-fg-brand font-semibold' : 'hover:bg-neutral-secondary text-body')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'business'" />
        <span class="text-sm">Doanh nghiệp</span>
      </div>
      <span class="text-xs text-fg-brand font-medium">(34)</span>
    </div>

    <div
      (click)="selectedRadio.set('nonprofit')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors ' +
        (selectedRadio() === 'nonprofit' ? 'bg-brand-softer text-fg-brand font-semibold' : 'hover:bg-neutral-secondary text-body')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'nonprofit'" />
        <span class="text-sm">Phi lợi nhuận</span>
      </div>
      <span class="text-xs text-body-subtle">(70)</span>
    </div>
  </div>
</ol-dropdown>`;

  readonly radioTs = `import { Component, signal } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown'
import { OlRadio } from '@edmicro/olkit/radio';

@Component({
  selector: 'app-radio-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlRadio],
  templateUrl: './radio-dropdown-demo.component.html'
})
export class RadioDropdownDemoComponent {
  readonly selectedRadio = signal<string>('business');
}`;

  // 5. With Toggle Inputs
  readonly toggleHtml = `<ol-dropdown label="Cấu hình & Quyền riêng tư" menuClass="w-80">
  <div class="space-y-3 p-2">
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-heading">Bật thông báo</div>
        <div class="text-xs text-body-subtle">Không bỏ lỡ sự kiện, buổi học và hội thảo quan trọng.</div>
      </div>
      <ol-toggle [(checked)]="notifyToggle" />
    </div>

    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-heading">Bật xác thực 2 lớp</div>
        <div class="text-xs text-body-subtle">Thêm một lớp bảo mật cho tài khoản của bạn.</div>
      </div>
      <ol-toggle [(checked)]="auth2FaToggle" />
    </div>

    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-heading">Ghi nhớ trên thiết bị này</div>
        <div class="text-xs text-body-subtle">Giữ đăng nhập mà không cần nhập lại mật khẩu.</div>
      </div>
      <ol-toggle [(checked)]="rememberDeviceToggle" />
    </div>

    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-heading">Yêu cầu mật khẩu mỗi lần</div>
        <div class="text-xs text-body-subtle">Luôn yêu cầu xác nhận mật khẩu để bảo mật tối đa.</div>
      </div>
      <ol-toggle [(checked)]="requirePasswordToggle" />
    </div>
  </div>
</ol-dropdown>`;

  readonly toggleTs = `import { Component, signal } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown'
import { OlToggle } from '@edmicro/olkit/forms-toggle';

@Component({
  selector: 'app-toggle-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlToggle],
  templateUrl: './toggle-dropdown-demo.component.html'
})
export class ToggleDropdownDemoComponent {
  readonly notifyToggle = signal<boolean>(true);
  readonly auth2FaToggle = signal<boolean>(true);
  readonly rememberDeviceToggle = signal<boolean>(true);
  readonly requirePasswordToggle = signal<boolean>(false);
}`;

  // 6. Checkbox Dropdown
  readonly checkboxHtml = `<ol-dropdown label="Cài đặt đăng nhập" menuClass="w-72">
  <div class="space-y-3 p-2">
    <div class="flex items-start gap-2.5">
      <ol-checkbox [(checked)]="rememberLogin" class="mt-0.5" />
      <div>
        <div class="text-sm font-semibold text-heading">Ghi nhớ đăng nhập</div>
        <div class="text-xs text-body-subtle">Tự động đăng nhập vào các lần truy cập tiếp theo.</div>
      </div>
    </div>

    <div class="flex items-start gap-2.5">
      <ol-checkbox [(checked)]="savePassword" class="mt-0.5" />
      <div>
        <div class="text-sm font-semibold text-heading">Lưu mật khẩu an toàn</div>
        <div class="text-xs text-body-subtle">Mã hóa mật khẩu trên trình duyệt hiện tại.</div>
      </div>
    </div>

    <div class="flex items-start gap-2.5">
      <ol-checkbox [(checked)]="emailNotify" class="mt-0.5" />
      <div>
        <div class="text-sm font-semibold text-heading">Thông báo qua Email</div>
        <div class="text-xs text-body-subtle">Gửi cảnh báo bảo mật khi có đăng nhập lạ.</div>
      </div>
    </div>
  </div>
</ol-dropdown>`;

  readonly checkboxTs = `import { Component, signal } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown'
import { OlCheckbox } from '@edmicro/olkit/checkbox';

@Component({
  selector: 'app-checkbox-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlCheckbox],
  templateUrl: './checkbox-dropdown-demo.component.html'
})
export class CheckboxDropdownDemoComponent {
  readonly rememberLogin = signal<boolean>(true);
  readonly savePassword = signal<boolean>(true);
  readonly emailNotify = signal<boolean>(false);
}`;

  // 7. Users Multi-Select Dropdown with Search
  readonly usersMultiSelectHtml = `<ol-dropdown label="Chọn thành viên" menuClass="w-64">
  <ol-dropdown-search placeholder="Tìm người dùng" [(query)]="query" />

  @for (m of members(); track m.name) {
    <!-- menuitemcheckbox: bấm để chọn/bỏ, menu KHÔNG đóng -->
    <div
      role="menuitemcheckbox"
      tabindex="0"
      [attr.aria-checked]="picked().includes(m.name)"
      class="flex cursor-pointer items-center justify-between gap-2 rounded-md p-2 hover:bg-neutral-secondary"
      (click)="toggle(m.name)"
      (keydown.enter)="toggle(m.name)"
      (keydown.space)="toggle(m.name); $event.preventDefault()"
    >
      <span class="flex min-w-0 items-center gap-2">
        <ol-avatar [text]="m.initials" size="xs" />
        <span class="truncate text-sm text-heading">{{ m.name }}</span>
      </span>
      <ol-checkbox inert [checked]="picked().includes(m.name)" />
    </div>
  } @empty {
    <ol-dropdown-state type="no-results" [query]="query()" />
  }

  <div class="border-t border-default pt-2">
    <ol-button size="xs" color="danger" [outline]="true" class="w-full [&>button]:w-full"
      [disabled]="!picked().length" (click)="picked.set([])">
      Bỏ chọn tất cả ({{ picked().length }})
    </ol-button>
  </div>
</ol-dropdown>`;

  readonly usersMultiSelectTs = `import { Component, computed, signal } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlButton } from '@edmicro/olkit/button'
import { stripDiacritics } from '@edmicro/olkit/core'
import { OlDropdown } from '@edmicro/olkit/dropdown'
import { OlCheckbox } from '@edmicro/olkit/checkbox';

const MEMBERS = [
  { initials: 'TB', name: 'Trần Gia Bảo' },
  { initials: 'TH', name: 'Phạm Thu Hà' },
  { initials: 'NG', name: 'Ngô Hoàng Giang' },
];

@Component({
  selector: 'app-users-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlDropdownSearch, OlDropdownState, OlAvatar, OlCheckbox, OlButton],
  templateUrl: './users-dropdown-demo.component.html'
})
export class UsersDropdownDemoComponent {
  query = signal('');
  picked = signal<string[]>([]);
  // Tìm không dấu: "ha" khớp "Hà".
  members = computed(() =>
    MEMBERS.filter((m) => stripDiacritics(m.name).includes(stripDiacritics(this.query().trim()))),
  );
  toggle(name: string) {
    this.picked.update((l) => (l.includes(name) ? l.filter((n) => n !== name) : [...l, name]));
  }
}`;

  // 8. With Scroll Dropdown
  readonly withScrollHtml = `<!-- Menu tự cuộn; ô tìm tự ghim trên đỉnh (sticky), chân menu ghim dưới đáy -->
<ol-dropdown label="Danh sách cuộn (Scrollable)" menuClass="w-64 max-h-72 overflow-y-auto">
  <ol-dropdown-search placeholder="Tìm người dùng" [(query)]="query" />

  @for (m of members(); track m.name; let i = $index) {
    <ol-dropdown-item [label]="i + 1 + '. ' + m.name" />
  } @empty {
    <ol-dropdown-state type="no-results" [query]="query()" />
  }

  <div class="sticky -bottom-2 -mb-2 border-t border-default bg-neutral-primary py-2">
    <ol-button size="xs" color="brand" class="w-full [&>button]:w-full">
      <ol-icon name="plus" size="xs" />
      Thêm người dùng
    </ol-button>
  </div>
</ol-dropdown>`;

  readonly withScrollTs = `import { Component, computed, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { stripDiacritics } from '@edmicro/olkit/core'
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-scroll-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlDropdownItem, OlDropdownSearch, OlDropdownState, OlButton, OlIcon],
  templateUrl: './scroll-dropdown-demo.component.html'
})
export class ScrollDropdownDemoComponent {
  query = signal('');
  members = computed(() =>
    MEMBERS.filter((m) => stripDiacritics(m.name).includes(stripDiacritics(this.query().trim()))),
  );
}`;

  // 9. Heading & Button Dropdown
  readonly headingButtonHtml = `<ol-dropdown label="Bộ sưu tập bài giảng" menuClass="w-64">
  <!-- Group Heading -->
  <div class="px-3 pt-2 pb-1 text-xs font-bold text-heading uppercase tracking-wider">
    Lưu vào bộ sưu tập
  </div>

  <div class="space-y-0.5">
    <ol-dropdown-item icon="folder" label="Bài giảng điện tử" />
    <ol-dropdown-item icon="folder" label="Bộ đề nổi bật" />
    <ol-dropdown-item icon="folder" label="Học liệu nâng cao" [selected]="true" />
    <ol-dropdown-item icon="folder" label="Kho đề thi chọn lọc" />
    <ol-dropdown-item icon="folder" label="Bài giảng tương tác" />
  </div>

  <div class="p-2 border-t border-default mt-1">
    <ol-button size="sm" [outline]="true" class="w-full justify-center">
      <ol-icon name="plus" size="xs" class="mr-1" />
      <span>Tạo bộ sưu tập mới</span>
    </ol-button>
  </div>
</ol-dropdown>`;

  readonly headingButtonTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-heading-button-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlDropdownItem, OlButton, OlIcon],
  templateUrl: './heading-button-dropdown-demo.component.html'
})
export class HeadingButtonDropdownDemoComponent {}`;

  // 10. User Activity Selection Dropdown
  readonly userSelectionHtml = `<ol-dropdown label="Trạng thái hoạt động" menuClass="w-72">
  <div class="space-y-1 p-1">
    <div class="flex items-center justify-between p-2 rounded-md hover:bg-neutral-secondary cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="NG" size="sm" />
        <div>
          <div class="text-xs font-semibold text-heading">Ngô Hoàng Giang</div>
          <div class="text-[11px] text-body-subtle">Hoạt động 3 giờ trước</div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between p-2 rounded-md hover:bg-neutral-secondary cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="NL" size="sm" />
        <div>
          <div class="text-xs font-semibold text-heading">Nguyễn Thị Lan</div>
          <div class="text-[11px] text-body-subtle">Hoạt động tuần trước</div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between p-2 rounded-md bg-brand-softer cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="DT" size="sm" />
        <div>
          <div class="text-xs font-bold text-fg-brand">Đặng Văn Toàn</div>
          <div class="text-[11px] text-fg-brand">Hoạt động 1 phút trước</div>
        </div>
      </div>
      <ol-badge color="brand" size="sm">Online</ol-badge>
    </div>

    <div class="flex items-center justify-between p-2 rounded-md hover:bg-neutral-secondary cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="LT" size="sm" />
        <div>
          <div class="text-xs font-semibold text-heading">Lê Phương Trang</div>
          <div class="text-[11px] text-body-subtle">Hoạt động 1 tháng trước</div>
        </div>
      </div>
    </div>
  </div>
</ol-dropdown>`;

  readonly userSelectionTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlBadge } from '@edmicro/olkit/badge'
import { OlDropdown } from '@edmicro/olkit/dropdown';

@Component({
  selector: 'app-user-selection-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlAvatar, OlBadge],
  templateUrl: './user-selection-dropdown-demo.component.html'
})
export class UserSelectionDropdownDemoComponent {}`;

  // 11. Number Stepper Counter Dropdown
  readonly counterHtml = `<ol-dropdown label="Số lượng người tham gia" menuClass="w-72 p-3">
  <div class="space-y-3">
    <!-- Người lớn -->
    <div class="flex items-center justify-between">
      <div>
        <div class="text-sm font-semibold text-heading">Người lớn</div>
        <div class="text-xs text-body-subtle">Từ 13 tuổi trở lên</div>
      </div>
      <ol-input-counter [(value)]="adultCount" [min]="0" [max]="20" size="sm" />
    </div>

    <!-- Trẻ em -->
    <div class="flex items-center justify-between">
      <div>
        <div class="text-sm font-semibold text-heading">Trẻ em</div>
        <div class="text-xs text-body-subtle">2 - 12 tuổi</div>
      </div>
      <ol-input-counter [(value)]="childCount" [min]="0" [max]="20" size="sm" />
    </div>

    <!-- Nhỏ tuổi -->
    <div class="flex items-center justify-between">
      <div>
        <div class="text-sm font-semibold text-heading">Nhỏ tuổi</div>
        <div class="text-xs text-body-subtle">Dưới 2 tuổi</div>
      </div>
      <ol-input-counter [(value)]="infantCount" [min]="0" [max]="10" size="sm" />
    </div>
  </div>
</ol-dropdown>`;

  readonly counterTs = `import { Component, signal } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown'
import { OlInputCounter } from '@edmicro/olkit/forms-input-counter';

@Component({
  selector: 'app-counter-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlInputCounter],
  templateUrl: './counter-dropdown-demo.component.html'
})
export class CounterDropdownDemoComponent {
  readonly adultCount = signal<number>(1);
  readonly childCount = signal<number>(4);
  readonly infantCount = signal<number>(0);
}`;

  // 12. With Forms (Date Range Filter using OL-Datepicker)
  readonly withFormsHtml = `<ol-dropdown label="Lọc theo khoảng ngày" menuClass="w-80 p-4">
  <div class="space-y-3">
    <div class="text-xs font-bold text-heading uppercase tracking-wider">
      Chọn thời gian
    </div>

    <div>
      <ol-datepicker
        label="Từ ngày"
        [(value)]="filterDateFrom"
        placeholder="Chọn ngày bắt đầu"
        size="sm"
      />
    </div>

    <div>
      <ol-datepicker
        label="Đến ngày"
        [(value)]="filterDateTo"
        placeholder="Chọn ngày kết thúc"
        size="sm"
      />
    </div>

    <div class="flex justify-end gap-2 pt-2 border-t border-default">
      <ol-button size="sm" [outline]="true">Đặt lại</ol-button>
      <ol-button size="sm" color="brand">Áp dụng</ol-button>
    </div>
  </div>
</ol-dropdown>`;

  readonly withFormsTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDatepicker } from '@edmicro/olkit/datepicker'
import { OlDropdown } from '@edmicro/olkit/dropdown';

@Component({
  selector: 'app-with-forms-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlButton, OlDatepicker],
  templateUrl: './with-forms-dropdown-demo.component.html'
})
export class WithFormsDropdownDemoComponent {
  readonly filterDateFrom = signal<Date | null>(new Date(2026, 10, 1));
  readonly filterDateTo = signal<Date | null>(new Date(2026, 10, 30));
}`;

  // 13. Text & Illustration (Empty Notification Dropdown)
  readonly illustrationHtml = `<ol-dropdown label="Thông báo hệ thống" menuClass="w-80 p-6 text-center">
  <div class="w-16 h-16 rounded-full bg-brand-softer flex items-center justify-center mx-auto mb-3 text-fg-brand">
    <ol-icon name="bell" size="xl" />
  </div>
  <h4 class="text-sm font-bold text-heading mb-1">Chưa có thông báo</h4>
  <p class="text-xs text-body-subtle leading-relaxed px-2">
    Bạn đã xem hết tất cả thông báo! Hãy quay lại sau để nhận các cập nhật mới nhất.
  </p>
</ol-dropdown>`;

  readonly illustrationTs = `import { Component } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-illustration-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlIcon],
  templateUrl: './illustration-dropdown-demo.component.html'
})
export class IllustrationDropdownDemoComponent {}`;

  // 14. Grid App Launcher Dropdown
  readonly gridHtml = `<ol-dropdown label="Ứng dụng & Dịch vụ" menuClass="w-72 p-2">
  <div class="grid grid-cols-3 gap-1.5">
    <a href="#account" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="user" size="lg" />
      <span class="text-[11px] font-medium">Tài khoản</span>
    </a>

    <a href="#settings" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="cog" size="lg" />
      <span class="text-[11px] font-medium">Cài đặt</span>
    </a>

    <a href="#inbox" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="mail" size="lg" />
      <span class="text-[11px] font-medium">Hộp thư</span>
    </a>

    <a href="#calendar" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="calendar" size="lg" />
      <span class="text-[11px] font-medium">Lịch thi</span>
    </a>

    <a href="#chat" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md bg-brand-softer text-fg-brand font-semibold transition-colors text-center">
      <ol-icon name="chat-round" size="lg" color="brand" />
      <span class="text-[11px]">Trò chuyện</span>
    </a>

    <a href="#revenue" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="credit-card" size="lg" />
      <span class="text-[11px] font-medium">Doanh thu</span>
    </a>

    <a href="#assignments" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="book-open" size="lg" />
      <span class="text-[11px] font-medium">Bài tập</span>
    </a>

    <a href="#reports" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="chart-pie" size="lg" />
      <span class="text-[11px] font-medium">Báo cáo</span>
    </a>

    <a href="#support" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-neutral-secondary text-body hover:text-fg-brand transition-colors text-center">
      <ol-icon name="headphones" size="lg" />
      <span class="text-[11px] font-medium">Hỗ trợ</span>
    </a>
  </div>
</ol-dropdown>`;

  readonly gridTs = `import { Component } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-grid-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlIcon],
  templateUrl: './grid-dropdown-demo.component.html'
})
export class GridDropdownDemoComponent {}`;

  // 15. Language Select Dropdown
  readonly languageHtml = `<ol-dropdown label="Ngôn ngữ" menuClass="w-52">
  <ol-dropdown-item icon="globe" label="Tiếng Việt" [selected]="selectedLanguage() === 'vi'" (itemClick)="selectedLanguage.set('vi')" />
  <ol-dropdown-item icon="globe" label="Tiếng Pháp" [selected]="selectedLanguage() === 'fr'" (itemClick)="selectedLanguage.set('fr')" />
  <ol-dropdown-item icon="globe" label="Tiếng Tây Ban Nha" [selected]="selectedLanguage() === 'es'" (itemClick)="selectedLanguage.set('es')" />
  <ol-dropdown-item icon="globe" label="Tiếng Đức" [selected]="selectedLanguage() === 'de'" (itemClick)="selectedLanguage.set('de')" />
  <ol-dropdown-item icon="globe" label="Tiếng Ý" [selected]="selectedLanguage() === 'it'" (itemClick)="selectedLanguage.set('it')" />
  <ol-dropdown-item icon="globe" label="中文 (繁體)" [selected]="selectedLanguage() === 'zh'" (itemClick)="selectedLanguage.set('zh')" />
</ol-dropdown>`;

  readonly languageTs = `import { Component, signal } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';

@Component({
  selector: 'app-language-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlDropdownItem],
  templateUrl: './language-dropdown-demo.component.html'
})
export class LanguageDropdownDemoComponent {
  readonly selectedLanguage = signal<string>('de');
}`;

  // 16. Menu with Promo Banner (Rich CTA Dropdown)
  readonly menuPromoHtml = `<ol-dropdown label="Khóa học & Môn học" menuClass="w-80 p-2.5">
  <!-- Promo CTA Top Card -->
  <div class="p-3 rounded-md border border-default bg-neutral-secondary/70 flex items-center justify-between gap-2.5 mb-2">
    <div class="min-w-0">
      <div class="text-sm font-bold text-heading leading-snug">
        Mở khoá toàn bộ tính năng
      </div>
      <button class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-body bg-neutral-primary border border-default rounded-lg shadow-2xs hover:bg-neutral-secondary cursor-pointer transition-colors">
        <ol-icon name="rocket" size="xs" />
        <span>Nâng cấp ngay</span>
      </button>
    </div>

    <div class="px-4 py-2.5 bg-neutral-primary border border-default rounded-md text-center shadow-2xs flex flex-col items-center justify-center shrink-0">
      <span class="text-base font-extrabold text-heading leading-tight">$19</span>
      <span class="text-2xs text-body-subtle mt-0.5">mỗi tháng</span>
    </div>
  </div>

  <!-- Subject List with 3 Action Icon Badges -->
  <div class="space-y-0.5">
    <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-neutral-secondary cursor-pointer">
      <div class="flex items-center gap-2">
        <span class="text-body-subtle font-bold text-xs">#</span>
        <span class="text-xs font-medium text-heading">Toán học</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="w-6 h-6 rounded-full bg-neutral-tertiary flex items-center justify-center text-body-subtle hover:text-heading"><ol-icon name="eye" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-neutral-tertiary flex items-center justify-center text-body-subtle hover:text-heading"><ol-icon name="file-text" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-neutral-tertiary flex items-center justify-center text-body-subtle hover:text-heading"><ol-icon name="globe" size="xs" /></button>
      </div>
    </div>

    <div class="border-t border-default/80"></div>

    <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-neutral-tertiary cursor-pointer">
      <div class="flex items-center gap-2">
        <span class="text-heading font-bold text-xs">#</span>
        <span class="text-xs font-bold text-heading">Ngữ văn</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="w-6 h-6 rounded-full bg-neutral-primary shadow-2xs flex items-center justify-center text-body"><ol-icon name="eye" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-neutral-primary shadow-2xs flex items-center justify-center text-body"><ol-icon name="file-text" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-neutral-primary shadow-2xs flex items-center justify-center text-body"><ol-icon name="globe" size="xs" /></button>
      </div>
    </div>

    <div class="border-t border-default/80"></div>

    <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-neutral-secondary cursor-pointer">
      <div class="flex items-center gap-2">
        <span class="text-body-subtle font-bold text-xs">#</span>
        <span class="text-xs font-medium text-heading">Tiếng Anh</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="w-6 h-6 rounded-full bg-neutral-tertiary flex items-center justify-center text-body-subtle hover:text-heading"><ol-icon name="eye" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-neutral-tertiary flex items-center justify-center text-body-subtle hover:text-heading"><ol-icon name="file-text" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-neutral-tertiary flex items-center justify-center text-body-subtle hover:text-heading"><ol-icon name="globe" size="xs" /></button>
      </div>
    </div>
  </div>

  <button class="w-full mt-2 py-2 px-3 bg-neutral-secondary/80 hover:bg-neutral-tertiary border border-default rounded-md text-xs font-semibold text-body flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
    <ol-icon name="eye" size="xs" />
    <span>Xem tất cả</span>
  </button>
</ol-dropdown>`;

  readonly menuPromoTs = `import { Component } from '@angular/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-menu-promo-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlIcon],
  templateUrl: './menu-promo-dropdown-demo.component.html'
})
export class MenuPromoDropdownDemoComponent {}`;

  // 17. Form Selects Dropdown using OL-Select
  readonly formSelectsHtml = `<ol-dropdown label="Cấu hình bộ lọc đề thi" menuClass="w-80 p-4">
  <div class="space-y-3">
    <ol-select
      label="Cấp học"
      [options]="levelOptions"
      [(value)]="selectedLevel"
      size="sm"
    />

    <ol-select
      label="Niên khoá"
      [options]="yearOptions"
      [(value)]="selectedYear"
      size="sm"
    />

    <div class="pt-2 border-t border-default flex justify-end gap-2">
      <ol-button size="sm" [outline]="true">Đặt lại</ol-button>
      <ol-button size="sm" color="brand">Lọc kết quả</ol-button>
    </div>
  </div>
</ol-dropdown>`;

  readonly formSelectsTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDropdown } from '@edmicro/olkit/dropdown'
import { OlSelect } from '@edmicro/olkit/select';

@Component({
  selector: 'app-form-selects-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlButton, OlSelect],
  templateUrl: './form-selects-dropdown-demo.component.html'
})
export class FormSelectsDropdownDemoComponent {
  readonly selectedLevel = signal<string>('thpt');
  readonly selectedYear = signal<string>('2026-2027');

  readonly levelOptions: SelectOption[] = [
    { label: 'Trung học cơ sở', value: 'thcs' },
    { label: 'Trung học phổ thông', value: 'thpt' },
    { label: 'Đại học & Cao đẳng', value: 'daihoc' },
  ];

  readonly yearOptions: SelectOption[] = [
    { label: '2025 - 2026', value: '2025-2026' },
    { label: '2026 - 2027', value: '2026-2027' },
    { label: '2027 - 2028', value: '2027-2028' },
  ];
}`;

  // 17b. Bộ lọc nâng cao — ol-date-range-picker + ol-select trong dropdown
  readonly advancedFilterHtml = `<!-- Lịch và danh sách chọn mặc định treo ra body (appendTo="body") nhưng
     vẫn tính là BÊN TRONG dropdown: chọn ngày, chuyển tháng, chọn cấp học
     không làm menu đóng. Menu đóng thì lớp nổi đang mở đóng theo. -->
<ol-dropdown #examFilterMenu label="Bộ lọc nâng cao" menuClass="w-96 p-4">
  <ol-icon triggerIcon name="filter" size="sm" />

  <div class="space-y-3">
    <div class="text-xs font-bold text-heading uppercase tracking-wider">
      Lọc đề thi thử
    </div>

    <ol-date-range-picker label="Ngày thi" [(value)]="examFilterRange" size="sm" />

    <ol-select
      label="Cấp học"
      placeholder="Tất cả cấp học"
      [options]="levelOptions"
      [(value)]="examFilterLevel"
      size="sm"
    />

    <div class="pt-2 border-t border-default flex justify-end gap-2">
      <ol-button size="sm" [outline]="true" (btnClick)="clearExamFilter()">Xoá lọc</ol-button>
      <!-- hide() đóng menu bằng code — lịch hay danh sách còn mở cũng đóng theo -->
      <ol-button size="sm" color="brand" (btnClick)="applyExamFilter(); examFilterMenu.hide()">
        Áp dụng
      </ol-button>
    </div>
  </div>
</ol-dropdown>

<p class="text-xs text-body">{{ appliedExamFilterText() }}</p>`;

  readonly advancedFilterTs = `import { Component, computed, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDateRangePicker, type DateRange } from '@edmicro/olkit/datepicker';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlIcon } from '@edmicro/olkit-icons';

@Component({
  selector: 'app-advanced-filter-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlButton, OlDateRangePicker, OlSelect, OlIcon],
  templateUrl: './advanced-filter-dropdown-demo.component.html'
})
export class AdvancedFilterDropdownDemoComponent {
  // Sửa trong panel là bản nháp — bấm Áp dụng mới lọc thật.
  readonly examFilterRange = signal<DateRange | null>(null);
  readonly examFilterLevel = signal<string | null>(null);
  readonly appliedExamFilter = signal<{ range: DateRange | null; level: string | null } | null>(null);

  readonly levelOptions: SelectOption[] = [
    { label: 'Trung học cơ sở', value: 'thcs' },
    { label: 'Trung học phổ thông', value: 'thpt' },
    { label: 'Đại học & Cao đẳng', value: 'daihoc' },
  ];

  readonly appliedExamFilterText = computed(() => {
    const filter = this.appliedExamFilter();
    if (!filter) return 'Chưa áp dụng bộ lọc — đang hiện toàn bộ đề thi thử.';

    const [from, to] = filter.range ?? [null, null];
    const day = (d: Date | null) => (d ? d.toLocaleDateString('vi-VN') : '…');
    const time = from || to ? \`\${day(from)} – \${day(to)}\` : 'Mọi ngày thi';
    const level = this.levelOptions.find((o) => o.value === filter.level)?.label ?? 'Mọi cấp học';
    return \`Đang lọc: \${time} · \${level}\`;
  });

  applyExamFilter(): void {
    this.appliedExamFilter.set({ range: this.examFilterRange(), level: this.examFilterLevel() });
  }

  clearExamFilter(): void {
    this.examFilterRange.set(null);
    this.examFilterLevel.set(null);
    this.appliedExamFilter.set(null);
  }
}`;

  // 18. Ready-to-use Trigger Variants
  readonly triggersHtml = `<div class="flex flex-wrap items-center gap-4 py-2">
  <!-- 1. Solid Button Trigger -->
  <ol-dropdown label="Menu thả">
    <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" />
    <ol-dropdown-item icon="settings" label="Cài đặt tài khoản" />
  </ol-dropdown>

  <!-- 2. Ghost Button (3 Dots) Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="w-10 h-10 inline-flex items-center justify-center rounded-md hover:bg-neutral-tertiary text-body transition-colors cursor-pointer"
    >
      <ol-icon name="dots-vertical" size="sm" />
    </button>
    <ol-dropdown-item icon="pencil" label="Chỉnh sửa" />
    <ol-dropdown-item icon="x" label="Xóa thao tác" [danger]="true" />
  </ol-dropdown>

  <!-- 3. Icon Only Outlined Button Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="w-10 h-10 inline-flex items-center justify-center rounded-md border border-default bg-neutral-primary hover:bg-neutral-secondary text-body shadow-2xs transition-colors cursor-pointer"
    >
      <ol-icon name="menu-dots" size="sm" />
    </button>
    <ol-dropdown-item icon="arrow-right" label="Chia sẻ link" />
    <ol-dropdown-item icon="download" label="Tải xuống tài liệu" />
  </ol-dropdown>

  <!-- 4. User Avatar Only Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-subtle/30 rounded-full transition-all"
    >
      <ol-avatar text="MA" size="sm" />
    </button>
    <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" />
    <ol-dropdown-item icon="settings" label="Cài đặt tài khoản" />
    <ol-dropdown-item icon="logout" label="Đăng xuất" [danger]="true" />
  </ol-dropdown>

  <!-- 5. User Avatar & Name Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="inline-flex items-center gap-2 px-3 py-1.5 bg-neutral-primary border border-default rounded-md hover:bg-neutral-secondary text-xs font-semibold text-heading shadow-2xs transition-colors cursor-pointer"
    >
      <ol-avatar text="MA" size="xs" />
      <span>Nguyễn Minh Anh</span>
      <ol-icon name="chevron-down" size="xs" class="text-fg-disabled" />
    </button>
    <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" />
    <ol-dropdown-item icon="settings" label="Cài đặt" />
    <ol-dropdown-item icon="logout" label="Đăng xuất" [danger]="true" />
  </ol-dropdown>

  <!-- 6. Date Range Link Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="inline-flex items-center gap-1.5 text-fg-brand hover:text-fg-brand text-sm font-semibold hover:underline cursor-pointer"
    >
      <span>31 Th11 - 31 Th12</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
    <ol-dropdown-item label="Hôm nay" />
    <ol-dropdown-item label="7 ngày qua" />
    <ol-dropdown-item label="30 ngày qua" />
    <ol-dropdown-item label="Tháng này" [selected]="true" />
  </ol-dropdown>
</div>`;

  readonly triggersTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-triggers-dropdown-demo',
  standalone: true,
  imports: [
    OlDropdown,
    OlDropdownItem,
    OlIcon,
    OlAvatar
  ],
  templateUrl: './triggers-dropdown-demo.component.html'
})
export class TriggersDropdownDemoComponent {}`;

  // 19. 4 System States (Ready to use)
  // 8b. Tìm kiếm trong menu — mẫu đầy đủ
  readonly searchFullHtml = `<!-- (a) Lọc tại chỗ -->
<ol-dropdown [label]="'Môn: ' + subject()" menuClass="w-60 max-h-80 overflow-y-auto">
  <ol-dropdown-search placeholder="Tìm môn học" [(query)]="subjectQuery" />
  @for (s of subjects(); track s) {
    <ol-dropdown-item [label]="s" [selected]="s === subject()" (itemClick)="subject.set(s)" />
  } @empty {
    <ol-dropdown-state type="no-results" [query]="subjectQuery()" />
  }
</ol-dropdown>

<!-- (b) Tìm trên máy chủ: Đang tải → kết quả / không có kết quả -->
<ol-dropdown [label]="teacher() || 'Chọn giáo viên'" menuClass="w-64">
  <ol-dropdown-search
    placeholder="Tìm giáo viên"
    [query]="teacherQuery()"
    (queryChange)="searchTeachers($event)"
  />
  @if (loading()) {
    <ol-dropdown-state type="loading" />
  } @else {
    @for (t of teachers(); track t) {
      <ol-dropdown-item [label]="t" [selected]="t === teacher()" (itemClick)="teacher.set(t)" />
    } @empty {
      <ol-dropdown-state type="no-results" [query]="teacherQuery()" />
    }
  }
</ol-dropdown>

<!-- (d) Giữ từ khoá khi đóng, không tự đưa con trỏ vào ô tìm -->
<ol-dropdown label="Bộ lọc môn (giữ từ khoá)" menuClass="w-60 max-h-80 overflow-y-auto">
  <ol-dropdown-search placeholder="Lọc môn" [autofocus]="false" [clearOnClose]="false" [(query)]="keepQuery" />
  @for (s of keptSubjects(); track s) {
    <ol-dropdown-item [label]="s" />
  } @empty {
    <ol-dropdown-state type="no-results" [query]="keepQuery()" />
  }
</ol-dropdown>

<!-- (c) Chưa có dữ liệu -->
<ol-dropdown label="Lớp đang dạy" menuClass="w-60">
  <ol-dropdown-search placeholder="Tìm lớp" [(query)]="classQuery" />
  <ol-dropdown-state type="empty" heading="Chưa có lớp nào"
    description="Lớp sẽ hiện khi nhà trường phân công." />
</ol-dropdown>`;

  readonly searchFullTs = `import { Component, computed, inject, signal } from '@angular/core';
import { stripDiacritics } from '@edmicro/olkit/core'
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { TeacherApi } from './teacher-api';

const matches = (text: string, q: string) =>
  stripDiacritics(text).includes(stripDiacritics(q.trim()));

@Component({
  selector: 'app-search-dropdown-demo',
  standalone: true,
  imports: [OlDropdown, OlDropdownItem, OlDropdownSearch, OlDropdownState],
  templateUrl: './search-dropdown-demo.component.html'
})
export class SearchDropdownDemoComponent {
  private api = inject(TeacherApi);

  // (a) Lọc tại chỗ
  subjectQuery = signal('');
  subject = signal('Ngữ văn');
  subjects = computed(() => SUBJECTS.filter((s) => matches(s, this.subjectQuery())));

  // (b) Tìm trên máy chủ
  teacherQuery = signal('');
  teacher = signal('');
  teachers = signal<string[]>([]);
  loading = signal(false);
  private request = 0;

  searchTeachers(query: string) {
    this.teacherQuery.set(query);
    // Bỏ câu trả lời CŨ: gõ nhanh thì kết quả của từ khoá trước có thể về sau.
    const id = ++this.request;
    this.loading.set(true);
    this.api.search(query).subscribe((list) => {
      if (id !== this.request) return;
      this.teachers.set(list);
      this.loading.set(false);
    });
  }

  // (c) Chưa có dữ liệu
  classQuery = signal('');
}`;

  readonly systemStatesHtml = `<!-- Có dữ liệu: các ol-dropdown-item như thường -->

<!-- Đang tải: ba thanh xương -->
<ol-dropdown-state type="loading" />

<!-- Rỗng: câu mặc định "Chưa có mục nào", đổi được bằng heading / description -->
<ol-dropdown-state type="empty" />
<ol-dropdown-state type="empty" heading="Chưa có lớp nào" description="Lớp sẽ hiện khi nhà trường phân công." />

<!-- Không có kết quả: chèn từ khoá vào câu -->
<ol-dropdown-state type="no-results" query="Đạo hàm" />`;

  readonly systemStatesTs = `import { Component } from '@angular/core';
import { OlDropdownState } from '@edmicro/olkit';

@Component({
  selector: 'app-system-states-demo',
  standalone: true,
  imports: [OlDropdownState],
  templateUrl: './system-states-demo.component.html'
})
export class SystemStatesDemoComponent {}`;

  // 21. Horizontal Dropdown
  readonly horizontalDropdownHtml = `  <div class="flex flex-col gap-6 py-2">
    <!-- Icon Picker Example -->
    <div>
      <span class="text-xs font-semibold text-body-subtle uppercase tracking-wider block mb-2">
        Icon Picker
      </span>
      <ol-dropdown label="Chọn biểu tượng" displayMode="horizontal" menuClass="w-[50vw]">
        <ol-dropdown-item label="🏠 Nhà" />
        <ol-dropdown-item label="⭐ Yêu thích" />
        <ol-dropdown-item label="🔥 Hot" />
        <ol-dropdown-item label="💎 Premium" />
        <ol-dropdown-item label="📚 Học liệu" />
        <ol-dropdown-item label="✏️ Bài tập" />
        <ol-dropdown-item label="📊 Báo cáo" />
        <ol-dropdown-item label="🎯 Mục tiêu" />
        <ol-dropdown-item label="🏆 Thành tích" />
        <ol-dropdown-item label="📅 Lịch" />
        <ol-dropdown-item label="💬 Trò chuyện" />
        <ol-dropdown-item label="🔔 Thông báo" />
      </ol-dropdown>
    </div>

    <!-- Tag Filter Example -->
    <div>
      <span class="text-xs font-semibold text-body-subtle uppercase tracking-wider block mb-2">
        Tag Filter / Category Selector
      </span>
      <ol-dropdown label="Chọn môn học" displayMode="horizontal">
        <ol-dropdown-item label="Toán học" icon="book-open" [selected]="true" />
        <ol-dropdown-item label="Ngữ văn" icon="book-open" />
        <ol-dropdown-item label="Tiếng Anh" icon="book-open" />
        <ol-dropdown-item label="Vật lý" icon="book-open" />
        <ol-dropdown-item label="Hóa học" icon="book-open" />
        <ol-dropdown-item label="Sinh học" icon="book-open" />
        <ol-dropdown-item label="Lịch sử" icon="book-open" />
        <ol-dropdown-item label="Địa lý" icon="book-open" />
        <ol-dropdown-item label="Tin học" icon="book-open" />
      </ol-dropdown>
    </div>

    <!-- Color Picker Example -->
    <div>
      <span class="text-xs font-semibold text-body-subtle uppercase tracking-wider block mb-2">
        Color Palette
      </span>
      <ol-dropdown label="Chọn màu" displayMode="horizontal" menuClass="w-96">
        <ol-dropdown-item customClass="bg-danger text-white hover:bg-danger-strong" label="Đỏ" />
        <ol-dropdown-item
          customClass="bg-brand text-white hover:bg-brand-strong"
          label="Xanh dương"
        />
        <ol-dropdown-item
          customClass="bg-success text-white hover:bg-success-strong"
          label="Xanh lá"
        />
        <ol-dropdown-item customClass="bg-warning text-white hover:bg-warning-strong" label="Vàng" />
        <ol-dropdown-item customClass="bg-purple text-white hover:bg-purple/85" label="Tím" />
        <ol-dropdown-item customClass="bg-pink text-white hover:bg-pink/85" label="Hồng" />
        <ol-dropdown-item customClass="bg-orange text-white hover:bg-orange/85" label="Cam" />
        <ol-dropdown-item customClass="bg-dark text-white hover:bg-dark-strong" label="Xám" />
      </ol-dropdown>
    </div>
  </div>`;
  // API Tables
  readonly contextHtml = `<ol-dropdown trigger="context" menuClass="w-56">
  <div trigger class="h-32 border border-dashed rounded-md">Bấm chuột phải vào đây</div>

  <ol-dropdown-item icon="pen" label="Sửa bài tập" />
  <ol-dropdown-item icon="trash" label="Xoá" [danger]="true" />
</ol-dropdown>`;

  readonly dropdownProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'string | null',
      default: 'null',
      description: 'Nhãn văn bản hiển thị trên nút kích hoạt mặc định.',
    },
    {
      name: 'isOpen',
      type: 'model<boolean>',
      default: 'false',
      description: 'Two-way model điều khiển trạng thái mở hoặc đóng của menu.',
    },
    {
      name: 'placement',
      type: 'DropdownPlacement',
      default: "'bottom-start'",
      description:
        'Vị trí thả menu: "bottom", "top", "left", "right", "bottom-start", "bottom-end", "top-start", "top-end", "right-start", "right-end", "left-start", "left-end". Hai chiều ngang kèm -start/-end căn mép trên/dưới theo nút — vd. menu tài khoản ở đáy sidebar dùng "right-end".',
    },
    {
      name: 'offset',
      type: 'input<number>',
      default: '8',
      description:
        'Khoảng cách (px) từ nút tới menu. Tăng khi nút nằm thụt trong một khung mà menu phải mọc ra NGOÀI khung — vd. thẻ tài khoản trong ol-app-nav (đệm 20px) mở sang phải phải vượt qua mép sidebar.',
    },
    {
      name: 'trigger',
      type: "'click' | 'hover' | 'context'",
      default: "'click'",
      description:
        'Cách mở menu: click, hover, hoặc context (chuột phải). Kiểu context neo menu vào con trỏ chứ không vào nút, và chuột trái không mở nó.',
    },
    {
      name: 'autoClose',
      type: "boolean | 'inside' | 'outside'",
      default: 'true',
      description: 'Tự động đóng khi nhấn bên ngoài hoặc nhấn vào các item bên trong.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hoá thao tác mở menu thả.',
    },
    {
      name: 'triggerClass',
      type: 'string',
      default: "''",
      description: 'Lớp CSS tuỳ biến cho nút kích hoạt.',
    },
    {
      name: 'menuClass',
      type: 'string',
      default: "''",
      description: 'Lớp CSS tuỳ biến cho khung popup menu (e.g. w-64, w-80, p-0, p-4).',
    },
    {
      name: 'appendTo',
      type: "input<'body' | null>",
      default: '"body"',
      description:
        "Đặt 'body' để đẩy menu ra ngoài cây DOM của component. Cần khi component nằm trong modal / drawer / bảng có overflow:hidden — khung modal tạo stacking context nên z-index không thoát ra được, và overflow:hidden cắt luôn phần tràn. Cùng tên và ý nghĩa với appendTo của ng-select và PrimeNG.",
    },
    {
      name: 'displayMode',
      type: "input<'vertical' | 'horizontal'>",
      default: "'vertical'",
      description:
        "Cách xếp mục trong menu. 'horizontal' xếp các ol-dropdown-item thành hàng ngang (ví dụ bảng chọn màu).",
    },
  ];

  readonly dropdownEvents: DocApiEvent[] = [
    {
      name: 'opened',
      type: 'void',
      description: 'Phát ra khi menu dropdown được mở.',
    },
    {
      name: 'closed',
      type: 'void',
      description: 'Phát ra khi menu dropdown được đóng.',
    },
  ];

  readonly dropdownMethods: DocApiMethod[] = [
    {
      name: 'show()',
      parameters: 'void',
      returnType: 'void',
      description: 'Mở menu thả xuống theo chương trình.',
    },
    {
      name: 'hide()',
      parameters: 'void',
      returnType: 'void',
      description:
        'Đóng menu thả xuống theo chương trình. Lớp nổi mở từ trong menu (lịch, danh sách của ol-select) đóng theo.',
    },
    {
      name: 'toggle()',
      parameters: 'void',
      returnType: 'void',
      description: 'Chuyển đổi trạng thái đóng/mở của menu.',
    },
  ];

  readonly headerDemoHtml = `<ol-dropdown label="Tài khoản" menuClass="w-64 p-0">
  <ol-dropdown-header heading="Nguyễn Minh Anh" helperText="giaovien@onluyen.vn" />

  <div class="p-1.5">
    <ol-dropdown-item icon="user" label="Hồ sơ của tôi" />
    <ol-dropdown-item icon="settings" label="Cài đặt" />
  </div>
</ol-dropdown>

<!-- Nội dung giàu hơn (avatar, form, ô chọn) lắp qua ng-content -->
<ol-dropdown label="Lớp đang dạy" menuClass="w-64 p-0">
  <ol-dropdown-header heading="Chọn lớp">
    <div class="mt-1.5 flex items-center gap-2">
      <ol-avatar text="12A" size="xs" />
      <span class="text-xs text-body-subtle">Đang dạy 3 lớp</span>
    </div>
  </ol-dropdown-header>

  <div class="p-1.5">
    <ol-dropdown-item icon="users-group-rounded" label="Lớp 12A1" />
    <ol-dropdown-item icon="users-group-rounded" label="Lớp 12A2" />
  </div>
</ol-dropdown>`;

  readonly headerDemoTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { lucide_bold, lucide_book_open, lucide_chart_pie, lucide_chevron_down, lucide_cog, lucide_credit_card, lucide_delete, lucide_earth, lucide_headphones, lucide_info, lucide_list, lucide_mail, lucide_pen, lucide_plus, lucide_rocket, lucide_settings, lucide_x } from '@edmicro/olkit-icons/lucide';
import { mynaui_dots_vertical } from '@edmicro/olkit-icons/mynaui';
import { solar_copy-linear } from '@edmicro/olkit-icons/solar';

@Component({
  standalone: true,
  imports: [OlDropdown, OlDropdownItem, OlDropdownHeader, OlAvatar],
  templateUrl: './my-component.html',
})
export class MyComponent {}`;

  readonly searchProperties: DocApiProperty[] = [
    {
      name: 'query',
      type: 'model<string>',
      default: "''",
      description:
        'Từ khoá đang gõ. Component KHÔNG tự lọc — nơi dùng lọc danh sách theo query (tại chỗ hoặc gọi máy chủ).',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Tìm kiếm'",
      description: 'Chữ gợi ý trong ô tìm; cũng là tên trợ năng khi không có ariaLabel.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description: 'Tên trợ năng của ô tìm, khi placeholder chưa đủ nghĩa.',
    },
    {
      name: 'autofocus',
      type: 'boolean',
      default: 'true',
      description: 'Mở menu thì đưa con trỏ vào ô tìm.',
    },
    {
      name: 'clearOnClose',
      type: 'boolean',
      default: 'true',
      description: 'Đóng menu thì xoá từ khoá — mở lại thấy đủ danh sách.',
    },
  ];

  readonly searchEvents: DocApiEvent[] = [
    {
      name: 'queryChange',
      type: 'string',
      description:
        'Phát mỗi lần từ khoá đổi (kể cả khi xoá lúc đóng menu). Dùng để gọi máy chủ; nhớ bỏ câu trả lời cũ.',
    },
  ];

  readonly stateProperties: DocApiProperty[] = [
    {
      name: 'type',
      type: "'loading' | 'empty' | 'no-results'",
      default: "'empty'",
      description:
        'Đang tải (3 thanh xương) · Rỗng (chưa có dữ liệu) · Không có kết quả (đã tìm mà không ra). Figma #5266:29107.',
    },
    {
      name: 'heading',
      type: 'string',
      default: "''",
      description: 'Tiêu đề; bỏ trống thì dùng câu mặc định theo type.',
    },
    {
      name: 'description',
      type: 'string',
      default: "''",
      description: 'Dòng phụ; bỏ trống thì dùng câu mặc định theo type.',
    },
    {
      name: 'query',
      type: 'string',
      default: "''",
      description: 'Từ khoá vừa tìm — chèn vào câu mặc định: Không tìm thấy “…”.',
    },
  ];

  readonly headerProperties: DocApiProperty[] = [
    {
      name: 'heading',
      type: 'string',
      default: "''",
      description: 'Dòng tiêu đề của khối đầu menu (thường là tên người dùng).',
    },
    {
      name: 'helperText',
      type: 'string',
      default: "''",
      description: 'Dòng phụ nhỏ dưới tiêu đề, ví dụ địa chỉ email.',
    },
  ];

  readonly itemProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'string | null',
      default: 'null',
      description: 'Văn bản tiêu đề hiển thị chính của mục menu.',
    },
    {
      name: 'icon',
      type: 'string | null',
      default: 'null',
      description: 'Tên biểu tượng vector hiển thị bên trái.',
    },
    {
      name: 'kbd',
      type: 'string | null',
      default: 'null',
      description: 'Phím tắt bàn phím hiển thị dạng huy hiệu (e.g. ⌘B, ⌘I, ⌘K).',
    },
    {
      name: 'suffixIcon',
      type: 'string | null',
      default: 'null',
      description: 'Tên biểu tượng hiển thị bên phải (e.g. chevron-right cho submenu).',
    },
    {
      name: 'secondaryText',
      type: 'string | null',
      default: 'null',
      description: 'Văn bản phụ hoặc số đếm hiển thị bên phải (e.g. (456)).',
    },
    {
      name: 'selected',
      type: 'boolean',
      default: 'false',
      description: 'Trạng thái mục đang được chọn (highlight màu brand).',
    },
    {
      name: 'danger',
      type: 'boolean',
      default: 'false',
      description: 'Định dạng màu đỏ cảnh báo cho các tác vụ nguy hiểm (Đăng xuất, Xóa).',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hoá thao tác click của mục.',
    },
    {
      name: 'href',
      type: 'string | null',
      default: 'null',
      description: 'Đường dẫn liên kết (chuyển sang thẻ <a> thay vì <button>).',
    },
    {
      name: 'routerLink',
      type: 'string | any[] | null',
      default: 'null',
      description: 'Đường dẫn Angular router; đặt thì mục render thành liên kết điều hướng.',
    },
    {
      name: 'active',
      type: 'boolean',
      default: 'false',
      description: 'Đánh dấu mục đang được chọn trong danh sách.',
    },
    {
      name: 'customClass',
      type: 'input<string>',
      default: "''",
      description:
        'Class thêm vào mục, đứng SAU class mặc định nên đè được nền/chữ (ví dụ bg-danger text-white).',
    },
  ];

  readonly itemEvents: DocApiEvent[] = [
    {
      name: 'itemClick',
      type: 'MouseEvent',
      description: 'Phát ra khi người dùng nhấp vào mục menu.',
    },
  ];
}
