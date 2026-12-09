import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import {
  OlDrawer,
  OlDrawerHeader,
  OlDrawerFooter,
  type DrawerPlacement,
} from '@edmicro/olkit/drawer';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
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
    OlButton,
    OlIcon,
    OlInput,
    OlSelect,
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
  providers: [provideOlIcons({ lucide_info })],
})
export class DrawerDocComponent {
  // ── 6. Biểu mẫu trong ngăn kéo ───────────────────────────────────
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
    <!-- close() chứ không open.set(false): (closed) vẫn bắn như khi đóng bằng Esc. -->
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

  // ── 5. Ngăn kéo bắt buộc hoàn tất ────────────────────────────────
  readonly forceOpen = signal<boolean>(false);
  readonly drawerClosed = signal<number>(0);

  readonly forceHtml = `<!-- Ba lối thoát, BA CỜ RIÊNG — tắt một cái không tắt cái kia.
     Tắt mỗi closeOnBackdrop thì Escape vẫn đóng được. -->
<ol-drawer
  #nganKeo
  [(isOpen)]="moNganKeo"
  placement="right"
  [closeOnBackdrop]="false"
  [closeOnEscape]="false"
  [showClose]="false"
  (closed)="donNhap()"
>
  <ol-drawer-header heading="Nộp bài kiểm tra" (closeClick)="nganKeo.close()" />

  <div class="flex-1 py-4">Nội dung…</div>

  <ol-drawer-footer layout="two-buttons">
    <!-- close() chứ KHÔNG isOpen.set(false): ghi thẳng vào signal thì (closed)
         không bắn và phần dọn nháp không chạy. -->
    <ol-button color="tertiary" (btnClick)="nganKeo.close()">Để sau</ol-button>
    <ol-button color="brand" (btnClick)="nopBai()">Nộp bài</ol-button>
  </ol-drawer-footer>
</ol-drawer>`;

  readonly forceTs = `// (closed) bắn dù đóng bằng cách nào — nút, Escape, hay code gọi
// isOpen.set(false). Nên đây là chỗ duy nhất cần dọn nháp, không phải
// rải logic dọn vào từng nút.
donNhap(): void {
  this.nhapDo.set(null);
  this.loiHienTai.set('');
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
    { name: 'ariaLabel', type: 'text', value: 'Bộ lọc đề thi', default: 'Ngăn kéo' },
    { name: 'backdrop', type: 'boolean', value: true, default: true },
    { name: 'closeOnBackdrop', type: 'boolean', value: true, default: true },
    { name: 'closeOnClickOutside', type: 'boolean', value: false, default: false },
    { name: 'showClose', type: 'boolean', value: true, default: true },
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

  readonly basicHtml = `<ol-button (btnClick)="mo.set(true)">Mở ngăn kéo</ol-button>

<ol-drawer [(isOpen)]="mo" ariaLabel="Bộ lọc đề thi">
  <ol-drawer-header heading="Bộ lọc đề thi" helperText="Chọn môn và mức độ" />
  <p class="text-sm text-body">Nội dung ngăn kéo đặt ở đây.</p>
</ol-drawer>`;

  readonly basicTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDrawer } from '@edmicro/olkit/drawer';

@Component({
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader, OlButton],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly mo = signal(false);
}`;

  readonly placementHtml = `<ol-drawer [(isOpen)]="mo" [placement]="placement()" size="base">
  <ol-drawer-header heading="Ngăn kéo" />
  <p class="text-sm text-body">Mở từ {{ placement() }}.</p>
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

  readonly fullExampleHtml = `<ol-drawer [(isOpen)]="mo" placement="right" size="lg">
  <ol-drawer-header heading="Giao bài tập" helperText="Chọn lớp và hạn nộp" />

  <div class="flex-1 space-y-3 py-2 text-sm text-body">
    <p>Phần thân cuộn được khi nội dung dài.</p>
  </div>

  <ol-drawer-footer layout="two-buttons">
    <ol-button color="tertiary" (btnClick)="mo.set(false)">Huỷ</ol-button>
    <ol-button color="brand">Giao bài</ol-button>
  </ol-drawer-footer>
</ol-drawer>`;

  readonly placementTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDrawer } from '@edmicro/olkit/drawer';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly mo = signal(false);
  readonly huong = signal<DrawerPlacement>('left');

  moTheoHuong(h: DrawerPlacement): void {
    this.huong.set(h);
    this.mo.set(true);
  }
}`;

  readonly fullExampleTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlDrawer } from '@edmicro/olkit/drawer';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDrawer, OlDrawerHeader, OlDrawerFooter, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly mo = signal(false);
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
      description: 'Bề rộng (trái/phải) hoặc chiều cao (trên/dưới) của ngăn kéo.',
    },
    {
      name: 'backdrop',
      type: 'input<boolean>',
      default: 'true',
      description: 'Dựng lớp phủ mờ phía sau. Lớp phủ dùng token `bg-overlay-backdrop`.',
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
      description: 'Hiện nút đóng ở góc.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Ngăn kéo'",
      description: 'Nhãn trợ năng cho hộp thoại. Nên đặt để trình đọc màn hình gọi đúng tên.',
    },
    {
      name: 'closed',
      type: 'output<void>',
      default: '—',
      description: 'Phát ra sau khi ngăn kéo đóng.',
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
      description: 'Icon đầu tiêu đề, dựng bằng ol-icon-shape 48px. Để rỗng thì không dựng khung.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả nhỏ dưới tiêu đề. Cùng tên với ol-modal-header.',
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
      name: 'closeClick',
      type: 'output<void>',
      default: '—',
      description: 'Phát ra khi bấm nút đóng.',
    },
  ];

  readonly footerApi: DocApiProperty[] = [
    {
      name: 'layout',
      type: 'input<DrawerFooterLayout>',
      default: "'two-buttons'",
      description: 'Cách xếp nút ở chân ngăn kéo, theo trục Type của Figma.',
    },
  ];
}
