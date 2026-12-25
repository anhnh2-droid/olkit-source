import { ChangeDetectionStrategy, Component, computed, linkedSignal, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { type OlHeaderSize } from '@edmicro/olkit/core';
import {
  OlDrawer,
  OlDrawerHeader,
  OlDrawerFooter,
  type DrawerAppendTo,
  type DrawerPlacement,
} from '@edmicro/olkit/drawer';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_funnel, lucide_info } from '@edmicro/olkit-icons/lucide';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-drawer-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlDrawer,
    OlDrawerHeader,
    OlDrawerFooter,
    OlBadge,
    OlButton,
    OlIcon,
    OlInput,
    OlSelect,
    OlSegmented,
    OlDatepicker,
    OlDropdown,
    OlDropdownItem,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './drawer-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info, lucide_funnel })],
})
export class DrawerDocComponent {
  // ── 9. Biểu mẫu trong ngăn kéo ───────────────────────────────────
  readonly formOpen = signal(false);
  readonly formSubjects = signal<string[]>([]);
  readonly formBirthday = signal<Date | null>(null);
  readonly formLastAction = signal('');

  readonly SUBJECT_OPTIONS: SelectOption[] = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
    { label: 'Vật lí', value: 'li' },
    { label: 'Hoá học', value: 'hoa' },
    { label: 'Sinh học', value: 'sinh' },
  ];

  readonly formHtml = `<!-- Biểu mẫu: KHÔNG đóng khi lỡ bấm ra ngoài — tắt closeOnBackdrop,
     để closeOnClickOutside mặc định (false). Esc và nút Huỷ vẫn đóng. -->
<ol-drawer
  #drawer
  [(isOpen)]="open"
  placement="right"
  size="lg"
  ariaLabel="Thêm học sinh vào lớp"
  [closeOnBackdrop]="false"
>
  <ol-drawer-header heading="Thêm học sinh vào lớp" description="Điền thông tin rồi bấm Lưu" />

  <div class="flex-1 space-y-4 py-4">
    <ol-input label="Họ và tên" placeholder="Nguyễn Văn A" />

    <!-- Panel của select/datepicker/dropdown treo ra body (appendTo mặc định):
         bấm vào panel không bị coi là bấm ra ngoài ngăn kéo, Esc đóng panel trước. -->
    <ol-select label="Môn đăng ký" [options]="subjectOptions" [multiple]="true" [(value)]="subjects" />
    <ol-datepicker label="Ngày sinh" [(value)]="birthday" />
  </div>

  <ol-drawer-footer layout="three-buttons">
    <ol-button color="tertiary" (btnClick)="drawer.close()">Huỷ</ol-button>
    <ol-dropdown label="Thêm" placement="top-start">
      <ol-dropdown-item label="Lưu và thêm tiếp" (itemClick)="saveAndAddNext()" />
      <ol-dropdown-item label="Lưu nháp" (itemClick)="saveDraft()" />
    </ol-dropdown>
    <ol-button color="brand" (btnClick)="save(); drawer.close()">Lưu</ol-button>
  </ol-drawer-footer>
</ol-drawer>`;

  readonly formTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { OlDrawer, OlDrawerFooter, OlDrawerHeader } from '@edmicro/olkit/drawer';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';

@Component({
  selector: 'app-drawer-form-example',
  standalone: true,
  imports: [
    OlDrawer, OlDrawerHeader, OlDrawerFooter, OlButton,
    OlInput, OlSelect, OlDatepicker, OlDropdown, OlDropdownItem,
  ],
  templateUrl: './drawer-form-example.component.html',
})
export class DrawerFormExampleComponent {
  readonly open = signal(false);
  readonly subjects = signal<string[]>([]);
  readonly birthday = signal<Date | null>(null);
  readonly subjectOptions: SelectOption[] = [
    { label: 'Toán', value: 'toan' },
    { label: 'Ngữ văn', value: 'van' },
    { label: 'Tiếng Anh', value: 'anh' },
  ];

  save(): void {
    // Gửi biểu mẫu lên máy chủ.
  }

  saveDraft(): void {
    // Lưu nháp, ngăn kéo vẫn mở để điền tiếp.
  }

  saveAndAddNext(): void {
    this.save();
    this.subjects.set([]);
    this.birthday.set(null);
  }
}`;

  // ── 10. Hỏi trước khi đóng (autoClose=false) ─────────────────────
  readonly noteOpen = signal(false);
  readonly noteSaved = signal('Nắm chắc đạo hàm, cần luyện thêm số phức.');
  readonly noteDraft = signal('');
  readonly noteConfirming = signal(false);

  openNote(): void {
    this.noteDraft.set(this.noteSaved());
    this.noteConfirming.set(false);
    this.noteOpen.set(true);
  }

  requestCloseNote(): void {
    if (this.noteDraft() === this.noteSaved()) this.noteOpen.set(false);
    else this.noteConfirming.set(true);
  }

  saveNote(): void {
    this.noteSaved.set(this.noteDraft());
    this.noteOpen.set(false);
  }

  readonly confirmHtml = `<!-- autoClose=false: nút ✕ chỉ phát (closeClick), ngăn kéo CHƯA đóng.
     Esc và nền mờ đóng thẳng, không qua (closeClick) — tắt cả hai để mọi lối
     thoát đều phải hỏi. -->
<ol-drawer [(isOpen)]="open" placement="right" [closeOnBackdrop]="false" [closeOnEscape]="false">
  <ol-drawer-header
    heading="Nhận xét bài thi thử"
    description="Nguyễn Minh Anh — Thi thử THPT lần 3, Toán"
    [autoClose]="false"
    (closeClick)="requestClose()"
  />

  <div class="flex-1 py-4">
    <ol-input label="Nhận xét" [(value)]="draft" />
  </div>

  <!-- Hỏi ngay trong ngăn kéo, không mở thêm hộp thoại chồng lên. -->
  @if (confirming()) {
    <div role="alert" class="mb-3 space-y-2 rounded-md bg-warning-soft p-3">
      <p class="text-sm text-heading">Bỏ thay đổi chưa lưu?</p>
      <div class="flex justify-end gap-2">
        <ol-button color="tertiary" size="sm" (btnClick)="confirming.set(false)">Sửa tiếp</ol-button>
        <ol-button color="danger" size="sm" (btnClick)="open.set(false)">Bỏ thay đổi</ol-button>
      </div>
    </div>
  }

  <ol-drawer-footer layout="two-buttons">
    <ol-button color="tertiary" (btnClick)="requestClose()">Huỷ</ol-button>
    <ol-button color="brand" (btnClick)="save()">Lưu</ol-button>
  </ol-drawer-footer>
</ol-drawer>`;

  readonly confirmTs = `readonly open = signal(false);
readonly saved = signal('Nắm chắc đạo hàm, cần luyện thêm số phức.');
readonly draft = signal('');
readonly confirming = signal(false);

openDrawer(): void {
  this.draft.set(this.saved());
  this.confirming.set(false);
  this.open.set(true);
}

// Nút ✕ và nút Huỷ cùng đi qua đây: chưa sửa gì thì đóng luôn, có thay đổi thì hỏi.
requestClose(): void {
  if (this.draft() === this.saved()) this.open.set(false);
  else this.confirming.set(true);
}

save(): void {
  this.saved.set(this.draft());
  this.open.set(false);
}`;

  // ── 8. Ngăn kéo bắt buộc hoàn tất ────────────────────────────────
  readonly forceOpen = signal<boolean>(false);
  readonly drawerClosed = signal<number>(0);

  readonly forceHtml = `<!-- Ba lối thoát, BA CỜ RIÊNG — tắt một cái không tắt cái kia.
     Tắt mỗi closeOnBackdrop thì Escape vẫn đóng được. -->
<ol-drawer
  #drawer
  [(isOpen)]="open"
  placement="right"
  heading="Nộp bài kiểm tra"
  description="Kiểm lại trước khi nộp"
  [closeOnBackdrop]="false"
  [closeOnEscape]="false"
  [showClose]="false"
  (closed)="clearDraft()"
>
  <div class="flex-1 py-4">Nội dung…</div>

  <ol-drawer-footer layout="two-buttons">
    <!-- Gọi close() hay ghi thẳng open.set(false) đều được: (closed) phát
         ở MỌI lần isOpen chuyển sang false. -->
    <ol-button color="tertiary" (btnClick)="drawer.close()">Để sau</ol-button>
    <ol-button color="brand" (btnClick)="submit(); open.set(false)">Nộp bài</ol-button>
  </ol-drawer-footer>
</ol-drawer>`;

  readonly forceTs = `// (closed) phát dù đóng bằng cách nào — nút, Escape, close(), hay cha ghi
// thẳng open.set(false) qua [(isOpen)]. Nên đây là chỗ duy nhất cần dọn
// nháp, không phải rải logic dọn vào từng nút.
clearDraft(): void {
  this.draft.set(null);
  this.error.set('');
}`;

  /** Như modal: `isOpen` trong playground vì drawer là lớp phủ, không thu nhỏ được. */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'placement',
      type: 'select',
      options: ['left', 'right', 'top', 'bottom'],
      value: 'right',
      default: 'left',
    },
    {
      name: 'size',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl', 'full'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'width',
      label: 'width (%)',
      type: 'number',
      value: '',
      min: 1,
      max: 100,
      hint: 'Để trống hoặc 0 thì theo size. Có giá trị thì thay size: % chiều ngang (trái/phải) hoặc chiều cao (trên/dưới)',
    },
    { name: 'fullScreen', type: 'boolean', value: false, default: false },
    { name: 'floating', type: 'boolean', value: false, default: false },
    {
      name: 'modal',
      type: 'boolean',
      value: true,
      default: true,
      hint: 'Tắt: không lớp phủ, không bẫy tiêu điểm, trang phía sau vẫn dùng được',
    },
    { name: 'heading', type: 'text', value: 'Bộ lọc đề thi', default: '' },
    { name: 'description', type: 'text', value: 'Chọn môn và mức độ', default: '' },
    { name: 'icon', type: 'icon', value: '', default: '' },
    { name: 'headingLevel', type: 'number', value: 2, default: 2, min: 1, max: 6 },
    {
      name: 'headerSize',
      type: 'select',
      options: ['sm', 'base', 'lg'],
      value: 'base',
      default: 'base',
      hint: 'Cỡ phần đầu mặc định: khung icon, tiêu đề, mô tả và nút đóng đổi cùng nhau',
    },
    {
      name: 'iconColor',
      type: 'select',
      options: ['white', 'brand', 'red', 'yellow', 'green', 'gray', 'dark'],
      value: 'white',
      default: 'white',
      hint: 'Màu khung icon — chỉ có tác dụng khi có icon',
    },
    {
      name: 'ariaLabel',
      type: 'text',
      value: 'Ngăn kéo',
      default: 'Ngăn kéo',
      hint: 'Chỉ dùng khi không có heading',
    },
    { name: 'closeLabel', type: 'text', value: 'Đóng', default: 'Đóng' },
    { name: 'backdrop', type: 'boolean', value: true, default: true },
    { name: 'closeOnBackdrop', type: 'boolean', value: true, default: true },
    { name: 'closeOnClickOutside', type: 'boolean', value: false, default: false },
    { name: 'showClose', type: 'boolean', value: true, default: true },
    {
      name: 'headless',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Bỏ đệm, nút đóng và phần đầu mặc định',
    },
    {
      name: 'appendTo',
      type: 'select',
      options: ['self', 'body'],
      value: 'self',
      default: 'self',
    },
    { name: 'panelClass', type: 'text', value: '', default: '' },
    { name: 'backdropClass', type: 'text', value: '', default: '' },
    {
      name: 'isOpen',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Bật để mở ngăn kéo thật',
    },
    { name: 'closeOnEscape', type: 'boolean', value: true, default: true },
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

  readonly guardOpen = signal(false);
  readonly note = signal('');
  readonly confirmDiscard = () => !this.note() || confirm('Bỏ nội dung đang nhập?');

  readonly guardHtml = `<ol-drawer [(isOpen)]="open" heading="Sửa ghi chú" [beforeClose]="confirmDiscard">
  <ol-input label="Ghi chú" [(value)]="note" />
</ol-drawer>`;

  readonly guardTs = `import { Component, signal } from '@angular/core';
import { OlDrawer } from '@edmicro/olkit/drawer';
import { OlInput } from '@edmicro/olkit/input';

@Component({
  selector: 'app-note-drawer',
  imports: [OlDrawer, OlInput],
  templateUrl: './note-drawer.html',
})
export class NoteDrawer {
  readonly open = signal(true);
  readonly note = signal('');
  readonly confirmDiscard = () => !this.note() || confirm('Bỏ nội dung đang nhập?');
}`;

  /** Mỗi demo một cờ riêng để mở nhiều ngăn kéo không đè nhau. */
  readonly basicOpen = signal(false);
  readonly placementOpen = signal(false);
  readonly currentPlacement = signal<DrawerPlacement>('left');
  readonly fullOpen = signal(false);

  readonly PLACEMENTS: DrawerPlacement[] = ['left', 'right', 'top', 'bottom'];

  openWithPlacement(placement: DrawerPlacement): void {
    this.currentPlacement.set(placement);
    this.placementOpen.set(true);
  }

  readonly basicHtml = `<ol-button (btnClick)="open.set(true)">Mở ngăn kéo</ol-button>

<!-- heading tự dựng phần đầu; nút ✕ của nó đóng ngăn kéo và panel được gắn
     aria-labelledby tới tiêu đề. -->
<ol-drawer [(isOpen)]="open" heading="Bộ lọc đề thi" description="Chọn môn và mức độ">
  <p class="text-sm text-body">Nội dung ngăn kéo đặt ở đây.</p>
</ol-drawer>`;

  readonly basicTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDrawer } from '@edmicro/olkit/drawer';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly open = signal(false);
}`;

  readonly placementHtml = `<ol-drawer [(isOpen)]="open" [placement]="placement()" [heading]="'Mở từ ' + placement()">
  <p class="text-sm text-body">Ngăn kéo bám cạnh {{ placement() }} của màn hình.</p>
</ol-drawer>`;

  // ── 3. Responsive: độ rộng theo % màn hình ───────────────────────
  readonly responsiveOpen = signal(false);
  readonly responsivePlacement = signal<DrawerPlacement>('right');
  /** Chuỗi thô của ô nhập — giữ riêng để gõ dở ("", "1") không làm ngăn kéo nhảy. */
  readonly widthInput = signal('60');

  /** Số 1–100 từ ô nhập; trống, gõ dở hay ngoài khoảng thì `null`. */
  private readonly parsedWidth = computed(() => {
    const text = this.widthInput().trim();
    const n = Number(text);
    return text !== '' && Number.isFinite(n) && n >= 1 && n <= 100 ? n : null;
  });

  readonly widthInvalid = computed(() => this.parsedWidth() === null);

  /**
   * Giá trị đưa vào `[width]`. Ô không hợp lệ thì giữ cỡ trước chứ không đẩy
   * `0` hay số âm xuống — thư viện sẽ coi đó là chưa đặt và nhảy về `size`.
   */
  readonly widthPercent = linkedSignal<number | null, number>({
    source: this.parsedWidth,
    computation: (n, previous) => n ?? previous?.value ?? 60,
  });

  readonly responsiveHorizontal = computed(() => {
    const p = this.responsivePlacement();
    return p === 'left' || p === 'right';
  });

  readonly placementOptions: SegmentedOption[] = [
    { value: 'left', label: 'Trái' },
    { value: 'right', label: 'Phải' },
    { value: 'top', label: 'Trên' },
    { value: 'bottom', label: 'Dưới' },
  ];

  setResponsivePlacement(value: string | number | null): void {
    this.responsivePlacement.set(value as DrawerPlacement);
  }

  readonly responsiveHtml = `<ol-input
  type="number"
  [label]="horizontal() ? 'Độ rộng (%)' : 'Chiều cao (%)'"
  [(value)]="widthInput"
  [state]="widthInvalid() ? 'error' : 'default'"
  [helperText]="widthInvalid() ? 'Nhập số từ 1 đến 100' : 'Từ 1 đến 100'"
/>
<ol-segmented ariaLabel="Cạnh mở" [options]="placementOptions"
  [value]="placement()" (valueChange)="setPlacement($event)" />
<ol-button (btnClick)="open.set(true)">Mở ngăn kéo</ol-button>

<!-- width: % chiều ngang với left/right (vw), % chiều cao với top/bottom (dvh).
     Có width thì size bị bỏ qua. Đổi giá trị khi đang mở thì ngăn kéo đổi cỡ ngay. -->
<ol-drawer
  [(isOpen)]="open"
  [placement]="placement()"
  [width]="widthPercent()"
  heading="Ngăn kéo theo phần trăm"
>
  <p class="text-sm text-body">
    Ngăn kéo {{ horizontal() ? 'rộng' : 'cao' }} {{ widthPercent() }}% màn hình.
  </p>
</ol-drawer>`;

  readonly responsiveTs = `import { Component, computed, linkedSignal, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDrawer, type DrawerPlacement } from '@edmicro/olkit/drawer';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlInput } from '@edmicro/olkit/input';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlButton, OlInput, OlSegmented],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly open = signal(false);
  readonly placement = signal<DrawerPlacement>('right');
  readonly widthInput = signal('60');

  private readonly parsedWidth = computed(() => {
    const text = this.widthInput().trim();
    const n = Number(text);
    return text !== '' && Number.isFinite(n) && n >= 1 && n <= 100 ? n : null;
  });

  readonly widthInvalid = computed(() => this.parsedWidth() === null);

  // Ô trống, gõ dở hay ngoài 1–100 thì giữ cỡ trước — ngăn kéo không nhảy khi đang gõ.
  readonly widthPercent = linkedSignal<number | null, number>({
    source: this.parsedWidth,
    computation: (n, previous) => n ?? previous?.value ?? 60,
  });

  readonly horizontal = computed(() => ['left', 'right'].includes(this.placement()));

  readonly placementOptions: SegmentedOption[] = [
    { value: 'left', label: 'Trái' },
    { value: 'right', label: 'Phải' },
    { value: 'top', label: 'Trên' },
    { value: 'bottom', label: 'Dưới' },
  ];

  setPlacement(value: string | number | null): void {
    this.placement.set(value as DrawerPlacement);
  }
}`;

  // ── 4. Toàn màn hình ─────────────────────────────────────────────
  readonly fullScreenOpen = signal(false);

  // ── 4b. Khung nổi ────────────────────────────────────────────────
  readonly floatingOpen = signal(false);
  readonly floatingHtml = `<ol-drawer [(isOpen)]="open" [floating]="true" size="lg" heading="Sửa trường học">…</ol-drawer>

<!-- Đổi khoảng hở -->
<ol-drawer [(isOpen)]="open" [floating]="true" panelClass="[--ol-drawer-gap:1rem]">…</ol-drawer>

<!-- app.config.ts: in "Esc" cạnh dấu ✕ của mọi ngăn kéo và hộp thoại -->
{ provide: OL_CLOSE_HINT, useValue: 'Esc' }`;

  readonly fullScreenHtml = `<ol-button (btnClick)="open.set(true)">Xem trước bài thi</ol-button>

<!-- Phủ kín màn hình: bỏ qua placement, size và width. -->
<ol-drawer
  [(isOpen)]="open"
  [fullScreen]="true"
  heading="Xem trước bài thi"
  description="Đề thi thử THPT 2026 — Toán · 90 phút · 50 câu"
>
  <div class="mx-auto w-full max-w-2xl flex-1 space-y-4 py-4">…</div>

  <ol-drawer-footer layout="two-buttons">
    <ol-button color="tertiary" (btnClick)="open.set(false)">Đóng</ol-button>
    <ol-button color="brand" (btnClick)="start()">Bắt đầu làm bài</ol-button>
  </ol-drawer-footer>
</ol-drawer>`;

  readonly previewQuestions = [
    {
      no: 1,
      text: 'Cho hàm số y = x³ − 3x + 2. Hàm số đạt cực đại tại điểm nào?',
      choices: ['x = −1', 'x = 1', 'x = 0', 'x = 2'],
    },
    {
      no: 2,
      text: 'Tập nghiệm của bất phương trình log₂(x − 1) < 3 là',
      choices: ['(1; 9)', '(1; 7)', '(−∞; 9)', '(9; +∞)'],
    },
    {
      no: 3,
      text: 'Số phức z = 3 − 4i có môđun bằng',
      choices: ['5', '7', '25', '√7'],
    },
  ];

  // ── 6. Phần đầu dựng từ input + (opened)/(closed) ────────────────
  readonly headerOpen = signal(false);
  readonly headerEvents = signal<string[]>([]);

  logHeaderEvent(name: 'opened' | 'closed'): void {
    const time = new Date().toLocaleTimeString('vi-VN');
    this.headerEvents.update((list) => [`${time} — (${name})`, ...list].slice(0, 4));
  }

  readonly headerHtml = `<!-- Không lắp <ol-drawer-header>: heading/description/icon/headingLevel dựng
     phần đầu mặc định. Nút ✕ của nó gọi close(); panel tự gắn aria-labelledby
     và aria-describedby. -->
<ol-drawer
  [(isOpen)]="open"
  placement="right"
  heading="Bộ lọc đề thi"
  description="Chọn môn và mức độ"
  icon="lucide_funnel"
  [headingLevel]="3"
  (opened)="log('opened')"
  (closed)="log('closed')"
>
  …
  <!-- Ghi thẳng vào signal: (closed) vẫn phát. -->
  <ol-button (btnClick)="open.set(false)">Áp dụng bộ lọc</ol-button>
</ol-drawer>`;

  readonly headerTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDrawer } from '@edmicro/olkit/drawer';
import { provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_funnel } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlButton],
  providers: [provideOlIcons({ lucide_funnel })],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly open = signal(false);

  // (opened)/(closed) phát ở MỌI lần isOpen đổi: nút, Esc, nền mờ, close(),
  // hay cha ghi thẳng open.set(...).
  log(name: 'opened' | 'closed'): void {
    console.log(name);
  }
}`;

  // ── 14. Cỡ phần đầu (headerSize / size) ──────────────────────────
  readonly headerSizes: readonly OlHeaderSize[] = ['sm', 'base', 'lg'];
  readonly headerSizeOpen = signal(false);
  readonly headerSizeChoice = signal<OlHeaderSize>('base');

  openWithHeaderSize(size: OlHeaderSize): void {
    this.headerSizeChoice.set(size);
    this.headerSizeOpen.set(true);
  }

  readonly headerSizeHtml = `<!-- Phần đầu mặc định: headerSize (size đã là bề rộng panel) -->
<ol-drawer
  [(isOpen)]="open"
  placement="right"
  heading="Bộ lọc đề thi"
  description="Chọn môn và mức độ"
  icon="lucide_funnel"
  headerSize="sm"
>
  …
</ol-drawer>

<!-- Tự lắp ol-drawer-header: đặt size trên chính header đó -->
<ol-drawer [(isOpen)]="open" placement="right">
  <ol-drawer-header size="lg" icon="lucide_funnel" heading="Bộ lọc đề thi" />
  …
</ol-drawer>`;

  readonly headerSizeTs = `import { Component, signal } from '@angular/core';
import { type OlHeaderSize } from '@edmicro/olkit/core';
import { OlDrawer, OlDrawerHeader } from '@edmicro/olkit/drawer';
import { provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_funnel } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader],
  providers: [provideOlIcons({ lucide_funnel })],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly open = signal(false);
  // Cùng một thang với ol-modal-header: sm 36px · base 48px · lg 64px khung icon.
  readonly coPhanDau = signal<OlHeaderSize>('sm');
}`;

  // ── 15. Badge cạnh tiêu đề ([headingSuffix]) + iconColor ─────────
  readonly suffixOpen = signal(false);

  readonly headingSuffixHtml = `<ol-drawer [(isOpen)]="open" placement="right" size="lg">
  <ol-drawer-header
    icon="user"
    iconColor="green"
    heading="Nguyễn Minh An — 12A1"
    description="Khối A00 · mục tiêu 27 điểm"
  >
    <!-- [headingSuffix]: cùng hàng, ngay sau tiêu đề. Không có heading thì khe này không hiện. -->
    <ol-badge headingSuffix color="green" size="sm">Đạt mục tiêu</ol-badge>
  </ol-drawer-header>
  …
</ol-drawer>`;

  readonly headingSuffixTs = `import { Component, signal } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlDrawer, OlDrawerHeader } from '@edmicro/olkit/drawer';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader, OlBadge],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly open = signal(false);
}`;

  // ── 11. Không chặn trang (modal=false) ───────────────────────────
  readonly nonModalOpen = signal(false);
  readonly answeredCount = signal(12);

  readonly nonModalHtml = `<ol-button (btnClick)="open.set(true)">Mẹo làm bài</ol-button>
<ol-button (btnClick)="answered.set(answered() + 1)">Đã làm {{ answered() }}/50 câu</ol-button>

<!-- Không lớp phủ, không bẫy tiêu điểm, không khoá cuộn, không aria-modal:
     trang phía sau vẫn bấm và cuộn được. Esc vẫn đóng. -->
<ol-drawer [(isOpen)]="open" [modal]="false" placement="right" size="sm" heading="Mẹo làm bài">
  …
</ol-drawer>`;

  // ── 12. appendTo, panelClass, backdropClass ──────────────────────
  readonly appendOpen = signal(false);
  readonly appendTarget = signal<DrawerAppendTo>('self');
  readonly appendOptions: SegmentedOption[] = [
    { value: 'self', label: "appendTo='self'" },
    { value: 'body', label: "appendTo='body'" },
  ];

  setAppendTarget(value: string | number | null): void {
    this.appendTarget.set(value as DrawerAppendTo);
  }

  readonly appendHtml = `<!-- Khung có transform: với appendTo='self', position: fixed của ngăn kéo
     bám theo khung này nên bị kẹt và cắt trong khung. 'body' chuyển lớp phủ +
     panel ra .ol-overlay-container khi mở, thoát ra cả màn hình. -->
<div class="h-48 overflow-hidden rounded-md border border-default [transform:translateZ(0)]">
  <ol-button (btnClick)="open.set(true)">Xem lịch sử thi thử</ol-button>

  <ol-drawer
    [(isOpen)]="open"
    placement="right"
    appendTo="body"
    heading="Lịch sử thi thử"
    panelClass="shadow-2xl"
    backdropClass="backdrop-blur-xs"
  >
    …
  </ol-drawer>
</div>`;

  readonly examHistory = [
    { name: 'Thi thử THPT lần 3 — Toán', date: '28/11/2026', score: '8,4' },
    { name: 'Thi thử ĐHQG HN — Tư duy định lượng', date: '15/11/2026', score: '7,9' },
    { name: 'Thi thử THPT lần 2 — Toán', date: '02/11/2026', score: '7,2' },
  ];

  // ── 13. Headless ─────────────────────────────────────────────────
  readonly headlessOpen = signal(false);

  readonly lessonOutline = [
    { title: 'Chương 1. Ứng dụng đạo hàm', lessons: 8, done: 8 },
    { title: 'Chương 2. Hàm số mũ và lôgarit', lessons: 6, done: 4 },
    { title: 'Chương 3. Nguyên hàm — Tích phân', lessons: 7, done: 0 },
    { title: 'Chương 4. Số phức', lessons: 5, done: 0 },
  ];

  readonly headlessHtml = `<!-- headless: không đệm, không nút ✕, không phần đầu mặc định — tự vẽ hết.
     Không có tiêu đề dựng sẵn nên đặt ariaLabel, và tự làm nút đóng. -->
<ol-drawer #drawer [(isOpen)]="open" [headless]="true" placement="left" ariaLabel="Mục lục khoá học">
  <div class="flex items-center justify-between bg-brand px-4 py-3 text-white">
    <span class="font-semibold">Toán 12 — Ôn thi THPT</span>
    <ol-button color="light" size="sm" (btnClick)="drawer.close()">Đóng</ol-button>
  </div>
  <nav class="flex-1 p-4">…</nav>
</ol-drawer>`;

  /**
   * Bốn bố cục chân ngăn kéo, khớp bốn biến thể Figma `ol-drawer-footer`.
   *
   * Khai thành mảng chứ không viết tay bốn khối: thêm một bố cục vào thư viện
   * mà quên trang này thì `check:mau-bien-the` báo đỏ, còn bốn khối rời thì ai
   * cũng tưởng đã đủ.
   */
  readonly footerLayouts = [
    { value: 'two-buttons' as const, mota: 'Hai nút, cân đều — dùng nhiều nhất.' },
    { value: 'three-buttons' as const, mota: 'Ba nút chia đều ba cột.' },
    { value: 'stacked' as const, mota: 'Xếp chồng dọc, cho màn hẹp.' },
    { value: 'buttons-links' as const, mota: 'Nút chính kèm liên kết phụ.' },
  ];

  readonly footerLayoutsHtml = `<!-- Bốn bố cục; nút thật truyền qua ng-content -->
<ol-drawer-footer layout="two-buttons">
  <ol-button color="tertiary" size="sm">Huỷ</ol-button>
  <ol-button color="brand" size="sm">Lưu</ol-button>
</ol-drawer-footer>

<ol-drawer-footer layout="three-buttons">
  <ol-button color="tertiary" size="sm">Huỷ</ol-button>
  <ol-button color="secondary" size="sm">Lưu nháp</ol-button>
  <ol-button color="brand" size="sm">Lưu</ol-button>
</ol-drawer-footer>

<!-- Xếp chồng dọc, cho màn hẹp -->
<ol-drawer-footer layout="stacked">
  <ol-button color="tertiary" size="sm">Huỷ</ol-button>
  <ol-button color="secondary" size="sm">Lưu nháp</ol-button>
  <ol-button color="brand" size="sm">Lưu</ol-button>
</ol-drawer-footer>

<!-- Nút chính kèm liên kết phụ -->
<ol-drawer-footer layout="buttons-links">
  <ol-button color="brand" size="sm">Lưu</ol-button>
  <a href="#" class="text-sm font-medium text-fg-brand hover:underline">Xem hướng dẫn</a>
</ol-drawer-footer>`;

  readonly fullExampleHtml = `<ol-drawer [(isOpen)]="open" placement="right" size="lg">
  <!-- Nút ✕ của header tự đóng ngăn kéo, không cần nối sự kiện. -->
  <ol-drawer-header heading="Giao bài tập" description="Chọn lớp và hạn nộp" />

  <div class="flex-1 space-y-3 py-2 text-sm text-body">
    <p>Phần thân cuộn được khi nội dung dài.</p>
  </div>

  <ol-drawer-footer layout="two-buttons">
    <ol-button color="tertiary" (btnClick)="open.set(false)">Huỷ</ol-button>
    <ol-button color="brand">Giao bài</ol-button>
  </ol-drawer-footer>
</ol-drawer>`;

  readonly placementTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDrawer, type DrawerPlacement } from '@edmicro/olkit/drawer';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly open = signal(false);
  readonly placement = signal<DrawerPlacement>('left');

  openFrom(placement: DrawerPlacement): void {
    this.placement.set(placement);
    this.open.set(true);
  }
}`;

  readonly fullExampleTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDrawer, OlDrawerFooter, OlDrawerHeader } from '@edmicro/olkit/drawer';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader, OlDrawerFooter, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly open = signal(false);
}`;

  readonly drawerApi: DocApiProperty[] = [
    {
      name: 'isOpen',
      type: 'model<boolean>',
      default: 'false',
      description: 'Trạng thái mở. Dùng hai chiều `[(isOpen)]` để ngăn kéo tự đóng.',
    },
    {
      name: 'placement',
      type: "input<'left' | 'right' | 'top' | 'bottom'>",
      default: "'left'",
      description: 'Cạnh màn hình mà ngăn kéo trượt ra.',
    },
    {
      name: 'size',
      type: "input<'sm' | 'base' | 'lg' | 'xl' | 'full'>",
      default: "'base'",
      description:
        'Bề rộng (trái/phải) hoặc chiều cao (trên/dưới) của ngăn kéo. Bị bỏ qua khi có `width` hoặc `fullScreen`.',
    },
    {
      name: 'width',
      type: 'input<number | null>',
      default: 'null',
      description:
        'Phần trăm màn hình theo trục trượt: chiều ngang (`vw`) với left/right, chiều cao (`dvh`) với top/bottom. Số dương thì thay `size`, kẹp vào 1–100 (trên 100 thành 100). `null`, `0`, số âm hay không phải số hữu hạn nghĩa là chưa đặt — dùng `size`. Đổi khi đang mở thì ngăn kéo đổi cỡ ngay.',
    },
    {
      name: 'floating',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Khung nổi: cách mép màn 8px (từ 768px là 12px), bo bốn góc. Khoảng hở là biến --ol-drawer-gap, đổi qua panelClass. fullScreen thì bỏ qua.',
    },
    {
      name: 'fullScreen',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Phủ kín màn hình, bỏ qua `placement`, `size` và `width`. Vào/ra bằng hiệu ứng mờ + phóng nhẹ thay vì trượt.',
    },
    {
      name: 'modal',
      type: 'input<boolean>',
      default: 'true',
      description:
        '`false`: không lớp phủ, không bẫy tiêu điểm, không khoá cuộn trang, không `aria-modal` — trang phía sau vẫn dùng được. Escape vẫn đóng nếu `closeOnEscape`.',
    },
    {
      name: 'heading',
      type: 'input<string>',
      default: "''",
      description:
        'Có giá trị mà không lắp `<ol-drawer-header>` thì ngăn kéo tự dựng phần đầu. Nút ✕ của phần đầu này gọi `close()` và theo `showClose`; panel được gắn `aria-labelledby` tới tiêu đề.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description:
        'Dòng mô tả của phần đầu mặc định; panel được gắn `aria-describedby` tới dòng này.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description: 'Icon đầu tiêu đề của phần đầu mặc định. Rỗng thì không dựng khung icon.',
    },
    {
      name: 'iconColor',
      type: 'input<IconShapeColor>',
      default: "'white'",
      description:
        "Màu khung icon của phần đầu mặc định, chuyển xuống `iconColor` của `ol-drawer-header`. `'brand'` / `'red'` / `'yellow'` / `'green'` cho nền nhạt, không viền.",
    },
    {
      name: 'headingLevel',
      type: 'input<1 | 2 | 3 | 4 | 5 | 6>',
      default: '2',
      description: 'Bậc thẻ tiêu đề (h1–h6) của phần đầu mặc định.',
    },
    {
      name: 'headerSize',
      type: 'input<OlHeaderSize>',
      default: "'base'",
      description:
        "Cỡ phần đầu mặc định (`'sm' | 'base' | 'lg'`), chuyển xuống `size` của `ol-drawer-header`. Tên `headerSize` vì `size` đã là bề rộng panel. Lắp `<ol-drawer-header>` riêng thì đặt `size` trên header đó.",
    },
    {
      name: 'closeLabel',
      type: 'input<string>',
      default: "'Đóng'",
      description: 'Tên trình đọc màn hình của nút đóng (nút góc và nút ✕ của phần đầu mặc định).',
    },
    {
      name: 'panelClass',
      type: 'input<string>',
      default: "''",
      description: 'Class nối thêm vào panel, sau class sẵn có — không thay.',
    },
    {
      name: 'backdropClass',
      type: 'input<string>',
      default: "''",
      description: 'Class nối thêm vào lớp phủ, sau class sẵn có — không thay.',
    },
    {
      name: 'appendTo',
      type: "input<'self' | 'body'>",
      default: "'self'",
      description:
        "`'body'`: khi mở, chuyển lớp phủ + panel vào `.ol-overlay-container` — thoát khỏi tổ tiên có `transform`/`filter`/`overflow` làm `position: fixed` lệch hoặc bị cắt.",
    },
    {
      name: 'headless',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Không đệm, không nút đóng, không phần đầu mặc định — nội dung tự vẽ hết qua `ng-content`. Tự đặt `ariaLabel` và tự làm nút đóng.',
    },
    {
      name: 'backdrop',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Dựng lớp phủ mờ phía sau. Lớp phủ dùng token `bg-overlay-backdrop`. Không có tác dụng khi `modal=false`.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bấm nền mờ thì đóng. Ngăn kéo chứa biểu mẫu nên đặt `false`.',
    },
    {
      name: 'closeOnClickOutside',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Bấm ra ngoài panel thì đóng, kể cả khi `backdrop=false` (nền mờ cũng tính là ngoài). Bấm vào panel select/datepicker/dropdown mở từ trong ngăn kéo (treo ra body) KHÔNG tính là ngoài. Giới hạn: lớp mở sau ngăn kéo mà không khai vùng bấm với ngăn xếp (`ol-select`, modal/alert-dialog khai báo ngoài ngăn kéo) thì cú bấm ra ngoài có thể đóng cả ngăn kéo cùng lượt. Biểu mẫu nên để `false` kèm `[closeOnBackdrop]="false"` để không mất dữ liệu khi lỡ bấm nền.',
    },
    {
      name: 'beforeClose',
      type: 'input<(() => boolean | Promise<boolean>) | null>',
      default: 'null',
      description:
        'Hỏi trước khi người dùng đóng bằng Esc, bấm nền, bấm ra ngoài hoặc nút ✕. Trả false (hoặc Promise ra false) thì ở lại. close() và [(isOpen)] đóng ngay, không hỏi.',
    },
    {
      name: 'closeOnEscape',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Nhấn phím Esc thì đóng. Tắt thì Esc không bị ngăn kéo nuốt: đi tiếp tới lớp nhận Esc bên dưới hoặc handler của trang.',
    },
    {
      name: 'showClose',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Hiện nút đóng: ở góc, hoặc trong phần đầu mặc định khi có `heading`. Có `<ol-drawer-header>` lắp vào thì nút góc nhường cho nút ✕ của header.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Ngăn kéo'",
      description:
        'Nhãn trợ năng của panel khi KHÔNG có tiêu đề (không `heading`, header lắp vào không có `heading`). Có tiêu đề thì panel dùng `aria-labelledby` và bỏ nhãn này.',
    },
    {
      name: 'opened',
      type: 'output<void>',
      default: '—',
      description:
        'Phát khi ngăn kéo mở — ở MỌI lần `isOpen` chuyển sang `true`: `open()`, `toggle()`, hay cha ghi thẳng qua `[(isOpen)]`.',
    },
    {
      name: 'closed',
      type: 'output<void>',
      default: '—',
      description:
        'Phát khi ngăn kéo đóng — ở MỌI lần `isOpen` chuyển sang `false`: nút đóng, Esc, nền mờ, `close()`, hay cha ghi thẳng `false` qua `[(isOpen)]`. Mỗi lần đóng chỉ phát một lần.',
    },
  ];

  readonly headerApi: DocApiProperty[] = [
    { name: 'heading', type: 'input<string>', default: "''", description: 'Tiêu đề ngăn kéo.' },
    {
      name: 'headingLevel',
      type: 'input<1 | 2 | 3 | 4 | 5 | 6>',
      default: '2',
      description: 'Bậc thẻ tiêu đề (h1–h6), để trang không bị nhảy bậc hay lặp <h1>.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description:
        'Icon đầu tiêu đề, dựng bằng ol-icon-shape (48px ở size base). Để rỗng thì không dựng khung.',
    },
    {
      name: 'iconColor',
      type: 'input<IconShapeColor>',
      default: "'white'",
      description:
        "Màu khung icon (kiểu `IconShapeColor` từ `@edmicro/olkit-icons`). `'white'` là mặc định Figma: nền trắng + viền. `'brand'` / `'red'` / `'yellow'` / `'green'` cho nền nhạt, không viền.",
    },
    {
      name: 'size',
      type: 'input<OlHeaderSize>',
      default: "'base'",
      description:
        "Cỡ cả phần đầu (`'sm' | 'base' | 'lg'`) — khung icon, tiêu đề, mô tả và nút đóng đổi cùng nhau. sm: icon 36px, tiêu đề `text-lg`, mô tả `text-sm`, nút đóng 32px · base: 48px, `text-xl`, `text-sm`, 36px · lg: 64px, `text-2xl`, `text-base`, 40px. Tiêu đề luôn `font-bold`. Kiểu `OlHeaderSize` từ `@edmicro/olkit/core`, dùng chung thang với `ol-modal-header`.",
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description:
        'Dòng mô tả nhỏ dưới tiêu đề. Cùng tên với ol-modal-header. Có mô tả thì hàng đầu căn trên; không có thì icon, tiêu đề và nút đóng căn giữa theo chiều dọc.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Bí danh cũ của description. Truyền cả hai thì description thắng.',
    },
    {
      name: 'showClose',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiện nút đóng trong phần đầu.',
    },
    {
      name: 'closeLabel',
      type: 'input<string>',
      default: "'Đóng'",
      description: 'Tên trình đọc màn hình của nút ✕ (`aria-label` + chữ ẩn).',
    },
    {
      name: '[headingSuffix]',
      type: 'slot',
      default: '—',
      description:
        'Nội dung gắn thuộc tính `headingSuffix` (ví dụ `ol-badge`) đứng cùng hàng, ngay sau tiêu đề. Chỉ hiện khi có `heading`; không chiếu gì thì không chiếm chỗ.',
    },
    {
      name: 'sticky',
      type: 'input<boolean>',
      default: 'false',
      description: 'Ghim khi thân ngăn kéo cuộn.',
    },
    {
      name: 'headingId',
      type: 'input<string>',
      default: 'tự sinh',
      description:
        '`id` của thẻ tiêu đề; `ol-drawer` gắn `aria-labelledby` của panel tới id này. Tự sinh, duy nhất trong trang — truyền vào khi cần id cố định.',
    },
    {
      name: 'descriptionId',
      type: 'input<string>',
      default: 'tự sinh',
      description:
        '`id` của dòng mô tả; `ol-drawer` gắn `aria-describedby` của panel tới id này. Tự sinh, truyền vào khi cần id cố định.',
    },
    {
      name: 'autoClose',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Nằm trong `ol-drawer` thì bấm nút ✕ phát `(closeClick)` rồi tự đóng ngăn kéo. `false`: chỉ phát `(closeClick)`, ngăn kéo vẫn mở — để hỏi xác nhận trước khi đóng (ví dụ 10). Đứng ngoài `ol-drawer` thì không có gì để đóng, chỉ phát sự kiện.',
    },
    {
      name: 'closeClick',
      type: 'output<void>',
      default: '—',
      description:
        'Phát khi bấm nút ✕, TRƯỚC khi ngăn kéo đóng. Mặc định không cần nối gì — ngăn kéo tự đóng. Cần chặn để hỏi lại thì đặt `[autoClose]="false"` và tự đóng trong handler. Chỉ nút ✕ phát sự kiện này; Esc, nền mờ hay `close()` thì không — muốn bắt mọi lần đóng, dùng `(closed)` của `ol-drawer`.',
    },
  ];

  readonly footerApi: DocApiProperty[] = [
    {
      name: 'sticky',
      type: 'input<boolean>',
      default: 'false',
      description: 'Ghim khi thân ngăn kéo cuộn.',
    },
    {
      name: 'layout',
      type: 'input<DrawerFooterLayout>',
      default: "'two-buttons'",
      description: 'Cách xếp nút ở chân ngăn kéo, theo trục Type của Figma.',
    },
  ];
}
