import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlButton, ButtonColor, ButtonSize, OlDownloadAppButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_file_text,
  lucide_info,
  lucide_plus,
  lucide_shield_check,
} from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';

@Component({
  selector: 'app-buttons-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlButton,
    OlDownloadAppButton,
    DocExampleComponent,
    DocVariantMatrixComponent,
    DocApiTableComponent,
    DocPlaygroundComponent,
    OlIcon,
    FigmaLinkComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './buttons-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_file_text, lucide_info, lucide_plus, lucide_shield_check })],
})
export class ButtonsDocComponent {
  // ── Sự kiện bấm ──────────────────────────────────────────────────
  // `clickCount` và `incrementClick()` ĐÃ CÓ sẵn ở dưới — dùng lại, không
  // khai thêm signal trùng tên.
  readonly storeClicks = signal<number>(0);

  readonly clickHtml = `<ol-button color="brand" (btnClick)="dem()">Bấm thử</ol-button>

<!-- (btnClick) KHÔNG bắn khi disabled hay loading — (click) thì vẫn bắn. -->
<ol-button [disabled]="true" (btnClick)="dem()">Disabled</ol-button>
<ol-button [loading]="true" (btnClick)="dem()">Loading</ol-button>

<ol-download-app-button store="appstore" (btnClick)="moCuaHang()" />`;

  readonly clickTs = `readonly soLan = signal(0);

// Dùng (btnClick) chứ không (click): ol-button chặn (btnClick) ở trạng thái
// disabled và loading, còn (click) bong bóng lên từ DOM nên vẫn bắn.
dem(): void {
  this.soLan.update((n) => n + 1);
}`;

  /** Thuộc tính đem ra chỉnh trong playground — khớp API thật của ol-button. */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'color',
      type: 'select',
      default: 'brand',
      options: [
        'brand',
        'primary',
        'secondary',
        'tertiary',
        'ghost',
        'success',
        'green',
        'danger',
        'red',
        'warning',
        'yellow',
        'purple',
        'dark',
        'light',
        'alternative',
        'default',
      ],
      value: 'brand',
      hint: 'Bảng màu theo Figma Ôn Luyện',
    },
    {
      name: 'focusColor',
      type: 'select',
      options: [
        '',
        'brand',
        'primary',
        'secondary',
        'tertiary',
        'ghost',
        'success',
        'green',
        'danger',
        'red',
        'warning',
        'yellow',
        'dark',
        'light',
        'alternative',
        'default',
      ],
      value: '',
      hint: 'Để trống để theo màu focus mặc định của nút',
    },
    {
      name: 'size',
      type: 'select',
      options: ['xs', 'sm', 'base', 'l', 'xl'],
      value: 'base',
      default: 'base',
      hint: 'có chữ: xs 28 · sm 36 · base 40 · l 48 · xl 52px',
    },
    { name: 'pill', type: 'boolean', value: false, default: false, hint: 'Bo tròn hoàn toàn' },
    {
      name: 'outline',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Chỉ viền, nền trong suốt',
    },
    {
      name: 'iconOnly',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Nút vuông chỉ chứa icon',
    },
    {
      name: 'leftIcon',
      type: 'icon',
      slot: 'leftIcon',
      value: '',
      default: '',
      hint: 'Icon đứng trước chữ',
    },
    {
      name: 'rightIcon',
      type: 'icon',
      slot: 'rightIcon',
      value: '',
      default: '',
      hint: 'Icon đứng sau chữ',
    },
    { name: 'loading', type: 'boolean', value: false, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    {
      name: 'type',
      type: 'select',
      options: ['button', 'submit', 'reset'],
      value: 'button',
      default: 'button',
    },
    { name: 'ariaLabel', type: 'text', value: '', default: '' },
    // Ba trục ARIA dưới dùng `select` với lựa chọn rỗng, KHÔNG dùng `boolean`.
    // Control `boolean` chỉ có hai trạng thái nên luôn đẩy `false`, sinh
    // `aria-expanded="false"` trên một nút chẳng điều khiển gì — ARIA hỏng,
    // tệ hơn không có. Component phân biệt `null` (không đặt) với `false`.
    {
      name: 'ariaExpanded',
      type: 'select',
      options: ['', 'true', 'false'],
      value: '',
      default: '',
    },
    { name: 'ariaControls', type: 'text', value: '', default: '' },
    { name: 'ariaPressed', type: 'select', options: ['', 'true', 'false'], value: '', default: '' },
    { name: 'fullWidth', type: 'boolean', value: false, default: false },
    {
      name: 'align',
      type: 'select',
      options: ['center', 'start'],
      value: 'center',
      default: 'center',
    },
    { name: 'active', type: 'boolean', value: false, default: false },
    { name: 'dashed', type: 'boolean', value: false, default: false },
    { name: 'disabledReason', type: 'text', value: '', default: '' },
  ];

  /** `''` -> `null` (không đặt thuộc tính), `'true'`/`'false'` -> boolean. */
  pgBool(khoa: string): boolean | null {
    const v = this.pgState()[khoa];
    return v === '' || v === undefined ? null : v === 'true' || v === true;
  }

  /** Đọc giá trị hiện tại từ playground để bind vào ol-button xem trước. */
  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  readonly isLoading = signal<boolean>(false);
  readonly dynamicColor = signal<ButtonColor>('brand');
  readonly dynamicSize = signal<ButtonSize>('base');
  readonly dynamicPill = signal<boolean>(true);
  readonly dynamicDisabled = signal<boolean>(false);
  readonly clickCount = signal<number>(0);
  readonly outlineToggle = signal<boolean>(false);

  toggleLoading(): void {
    this.isLoading.update((v) => !v);
  }

  incrementClick(): void {
    this.clickCount.update((v) => v + 1);
  }

  toggleOutlineTest(): void {
    this.outlineToggle.update((v) => !v);
  }

  // TS Code Snippets
  readonly buttonTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-button-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './button-demo.component.html',
})
export class ButtonDemoComponent {
  readonly soLanBam = signal<number>(0);

  handleClick(): void {
    this.soLanBam.update((n) => n + 1);
  }
}`;

  readonly downloadAppTs = `import { Component } from '@angular/core';
import { OlDownloadAppButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-download-app-demo',
  standalone: true,
  imports: [OlDownloadAppButton],
  templateUrl: './download-app-demo.component.html',
})
export class DownloadAppDemoComponent {}`;

  /** Cặp HTML của `buttonInteractiveTs` — chuỗi Ts đã viết sẵn từ lâu mà demo
   *  không nối vào, nên demo 12 là demo DUY NHẤT của trang không có khối mã để
   *  người đọc copy. */
  readonly buttonInteractiveCode = `<!-- Nút có trạng thái đang tải -->
<ol-button color="brand" [loading]="isLoading()" (click)="toggleLoading()">
  {{ isLoading() ? 'Đang tải dữ liệu...' : 'Bấm để thử Loading' }}
</ol-button>

<!-- Bắt sự kiện bấm -->
<ol-button color="success" (click)="incrementClick()">
  Đã bấm: {{ clickCount() }} lần
</ol-button>`;

  readonly buttonInteractiveTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { lucide_file_text, lucide_info, lucide_plus, lucide_shield_check } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-interactive-button-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './interactive-button-demo.component.html',
})
export class InteractiveButtonDemoComponent {
  readonly isLoading = signal<boolean>(false);
  readonly clickCount = signal<number>(0);

  toggleLoading(): void {
    this.isLoading.update((v) => !v);
  }

  incrementClick(): void {
    this.clickCount.update((v) => v + 1);
  }
}`;

  // 1. Download App Buttons Code Snippets
  readonly downloadAppCode = `<!-- Download App Buttons (Tự động thích ứng Light / Dark Theme) -->
<ol-download-app-button store="appstore" href="https://apple.com" />
<ol-download-app-button store="googleplay" href="https://play.google.com" />`;

  // 2. White / Secondary Matrix Code Snippets
  readonly whiteMatrixCode = `<!-- White / Secondary (Figma fill #FFFFFF / #F9FAFB, stroke #E5E7EB) -->
<!-- Standard (rounded-md 12px) & Pill (rounded-full) across 5 sizes: xs (32px), sm (36px), md (40px), lg (44px), xl (48px) -->
<ol-button [pill]="true" color="secondary" size="xs">
  <ol-icon name="arrow-left" size="xs" />
  Button text
  <ol-icon name="arrow-right" size="xs" />
</ol-button>

<ol-button [pill]="true" color="secondary" size="base">
  <ol-icon name="arrow-left" size="sm" />
  Button text
  <ol-icon name="arrow-right" size="sm" />
</ol-button>

<!-- Circle Icon Button ([pill]="true" [iconOnly]="true") -->
<ol-button [pill]="true" [iconOnly]="true" size="base" color="secondary">
  <ol-icon name="heart" size="sm" />
</ol-button>`;

  // 3. Green / Success Matrix Code Snippets
  readonly greenMatrixCode = `<!-- Green / Success (Figma fill #007A55, hover #006045, active #004D37) -->
<ol-button [pill]="true" color="success" size="xs">Button text</ol-button>
<ol-button [pill]="true" color="success" size="sm">Button text</ol-button>
<ol-button [pill]="true" color="success" size="base">Button text</ol-button>
<ol-button [pill]="true" color="success" size="l">Button text</ol-button>
<ol-button [pill]="true" color="success" size="xl">Button text</ol-button>`;

  // 4. Crimson / Danger Matrix Code Snippets
  readonly redMatrixCode = `<!-- Crimson Red / Danger (Figma fill #C70036, hover #A50036, active #85002C) -->
<ol-button [pill]="true" color="danger" size="xs">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="sm">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="base">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="l">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="xl">Button text</ol-button>`;

  // 5. Orange / Warning Matrix Code Snippets
  readonly orangeMatrixCode = `<!-- Orange / Warning (Figma fill #FF5A1F, hover #D03801, active #B43403) -->
<ol-button [pill]="true" color="warning" size="xs">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="sm">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="base">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="l">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="xl">Button text</ol-button>`;

  // 6. Brand Primary Blue Full Matrix Code Snippets
  readonly brandMatrixCode = `<!-- Brand Primary Blue (Figma fill #2B4182 / brand-700) -->
<!-- Row 1: Left + Right Icons across 5 sizes + Circle Icon -->
<ol-button [pill]="true" color="brand" size="base">
  <ol-icon name="arrow-left" size="sm" />
  Button text
  <ol-icon name="arrow-right" size="sm" />
</ol-button>

<!-- Row 2: Left Icon Only -->
<ol-button [pill]="true" color="brand" size="base">
  <ol-icon name="arrow-left" size="sm" />
  Button text
</ol-button>

<!-- Row 3: Right Icon Only -->
<ol-button [pill]="true" color="brand" size="base">
  Button text
  <ol-icon name="arrow-right" size="sm" />
</ol-button>

<!-- Row 4: Disabled State -->
<ol-button [pill]="true" color="brand" size="base" [disabled]="true">
  <ol-icon name="arrow-left" size="sm" />
  Button text
  <ol-icon name="arrow-right" size="sm" />
</ol-button>`;

  // Frame 1, Frame 3 & Contextual Action Buttons
  readonly frame1And3Code = `<!-- Figma Frame 1: Directional Action Buttons -->
<ol-button [pill]="false" color="secondary" size="base">
  <ol-icon name="arrow-left" size="sm" />
  Button
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  Button
  <ol-icon name="arrow-right" size="sm" />
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  <ol-icon name="arrow-down" size="sm" />
  Button
</ol-button>

<!-- Figma Frame 3: Document & Refresh Buttons -->
<ol-button [pill]="false" color="secondary" size="base">
  <ol-icon name="document-text" size="sm" />
  Nút bấm
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  Nút bấm
  <ol-icon name="document-text" size="sm" />
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  Làm mới
  <ol-icon name="refresh" size="sm" />
</ol-button>

<!-- Real-world Action Buttons in Figma: Bắt đầu, Thoát, Phóng to, Thu nhỏ -->
<ol-button [pill]="false" color="brand" size="l">
  <ol-icon name="arrow-left" size="sm" />
  Bắt đầu
  <ol-icon name="arrow-right" size="sm" />
</ol-button>
<ol-button [pill]="false" color="secondary" size="l">
  <ol-icon name="arrow-left" size="sm" />
  Thoát
  <ol-icon name="arrow-right" size="sm" />
</ol-button>
<ol-button [pill]="false" color="secondary" size="xs">
  <ol-icon name="maximize" size="xs" />
  Phóng to
</ol-button>
<ol-button [pill]="false" color="secondary" size="xs">
  <ol-icon name="close-circle" size="xs" />
  Thu nhỏ
</ol-button>`;

  // 7. Ghost Transparent Matrix Code Snippets
  readonly ghostMatrixCode = `<!-- Ghost Transparent (Figma fill transparent, hover #F3F4F6, text #4A5565) -->
<ol-button color="ghost" size="xs">Button text</ol-button>
<ol-button color="ghost" size="sm">Button text</ol-button>
<ol-button color="ghost" size="base">Button text</ol-button>
<ol-button color="ghost" size="l">Button text</ol-button>
<ol-button color="ghost" size="xl">Button text</ol-button>`;

  // 8. Dark Slate Matrix Code Snippets
  readonly darkMatrixCode = `<!-- Dark / Slate (#1E2939, text white) -->
<ol-button color="dark" size="xs">Button text</ol-button>
<ol-button color="dark" size="sm">Button text</ol-button>
<ol-button color="dark" size="base">Button text</ol-button>
<ol-button color="dark" size="l">Button text</ol-button>
<ol-button color="dark" size="xl">Button text</ol-button>`;

  // 9. Full Outline Matrices Code Snippets
  readonly outlineMatricesCode = `<!-- Outline Variants (Viền màu trong suốt Figma) -->
<ol-button [outline]="true" color="success" size="base">Success Outline</ol-button>
<ol-button [outline]="true" color="danger" size="base">Danger Outline</ol-button>
<ol-button [outline]="true" color="warning" size="base">Warning Outline</ol-button>
<ol-button [outline]="true" color="brand" size="base">Primary Outline</ol-button>
<ol-button [outline]="true" color="secondary" size="base">Secondary Outline</ol-button>`;

  // 10. Logo Inside Code Snippets
  readonly logoInsideCode = `<!-- Logo Inside Buttons (Figma Logo Slots) -->
<ol-button [iconOnly]="true" size="xl" color="secondary">
  <ol-icon name="shield-check" size="lg" />
</ol-button>`;

  // 11. Icon Only & Shapes
  readonly iconOnlyCode = `<!-- Icon Only Buttons: Circle vs Rounded Square -->
<!-- Nút icon TRÒN hoàn toàn: pill="true" + iconOnly="true" -->
<!-- Button size="base" → 40×40px vuông → pill="true" → tròn hoàn toàn -->
<ol-button [pill]="true" [iconOnly]="true" size="base" color="brand" ariaLabel="Yêu thích">
  <ol-icon name="heart" size="base" />
</ol-button>

<!-- Nút icon VUÔNG bo góc 12px: pill="false" + iconOnly="true" -->
<ol-button [pill]="false" [iconOnly]="true" size="base" color="secondary" ariaLabel="Tìm kiếm">
  <ol-icon name="magnifer" size="base" />
</ol-button>

<!-- Các size khác: xs(32×32) sm(36×36) l(44×44) xl(48×48) -->
<ol-button [pill]="true" [iconOnly]="true" size="xs" color="success" ariaLabel="Nhỏ">
  <ol-icon name="heart" size="sm" />
</ol-button>
<ol-button [pill]="true" [iconOnly]="true" size="xl" color="danger" ariaLabel="Lớn">
  <ol-icon name="heart" size="lg" />
</ol-button>`;

  readonly iconOnlyTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-icon-only-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  template: \`
    <!-- Icon tròn: pill="true" + iconOnly="true" -->
    <!-- Button tự động vuông (width=height) khi iconOnly="true" -->
    <ol-button [pill]="true" [iconOnly]="true" size="base" color="brand" ariaLabel="Yêu thích">
      <ol-icon name="heart" size="base" />
    </ol-button>

    <!-- Icon vuông bo góc 12px: pill="false" + iconOnly="true" -->
    <ol-button [pill]="false" [iconOnly]="true" size="base" color="secondary" ariaLabel="Tìm kiếm">
      <ol-icon name="magnifer" size="base" />
    </ol-button>
  \`,
})
export class IconOnlyDemoComponent {}`;

  // 13. Outline Toggle Stability Test (Regression: border-box size shift fix)
  /** Bộ lọc mẫu: mục đang bật. */
  readonly level = signal('Cấp 3');
  readonly levels = ['Cấp 1', 'Cấp 2', 'Cấp 3', 'Trường phổ thông nhiều cấp học'];
  readonly rowButtonCode = `<!-- Mục chọn trong bảng lọc -->
@for (item of levels; track item) {
  <ol-button
    align="start"
    color="ghost"
    size="sm"
    [fullWidth]="true"
    [active]="level() === item"
    [ariaPressed]="level() === item"
    (btnClick)="level.set(item)"
  >{{ item }}</ol-button>
}

<!-- Nút mời thêm điều kiện: viền đứt, bật rồi thì nền nhạt -->
<ol-button color="secondary" size="xs" [dashed]="true">Tỉnh thành</ol-button>
<ol-button color="secondary" size="xs" [dashed]="true" [active]="true">Cấp học: Cấp 3</ol-button>`;
  readonly disabledReasonCode = `<ol-button color="brand" [disabled]="true" disabledReason="Tài khoản chưa có quyền tạo trường">Thêm trường</ol-button>`;

  readonly fullWidthCode = `<ol-button color="brand" [fullWidth]="true">Đăng nhập</ol-button>`;

  readonly outlineToggleCode = `<!-- Bật/tắt outline không được làm kích thước nút / icon bị nhảy -->
<ol-button color="brand" size="base" [outline]="isOutline()">Brand</ol-button>
<ol-button color="secondary" size="base" [outline]="isOutline()">Secondary</ol-button>
<ol-button color="danger" size="base" [outline]="isOutline()">Danger</ol-button>

<ol-button color="brand" size="base" [iconOnly]="true" [outline]="isOutline()">
  <ol-icon name="plus" size="sm" />
</ol-button>`;

  // TypeScript Snippets for HTML Examples
  readonly whiteMatrixTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-white-matrix-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './white-matrix-demo.component.html',
})
export class WhiteMatrixDemoComponent {}`;

  readonly greenMatrixTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-green-matrix-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './green-matrix-demo.component.html',
})
export class GreenMatrixDemoComponent {}`;

  readonly redMatrixTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-red-matrix-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './red-matrix-demo.component.html',
})
export class RedMatrixDemoComponent {}`;

  readonly orangeMatrixTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-orange-matrix-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './orange-matrix-demo.component.html',
})
export class OrangeMatrixDemoComponent {}`;

  readonly brandMatrixTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-brand-matrix-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './brand-matrix-demo.component.html',
})
export class BrandMatrixDemoComponent {}`;

  readonly frame1And3Ts = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-frame-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './frame-demo.component.html',
})
export class FrameDemoComponent {}`;

  readonly ghostMatrixTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-ghost-matrix-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './ghost-matrix-demo.component.html',
})
export class GhostMatrixDemoComponent {}`;

  readonly darkMatrixTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-dark-matrix-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './dark-matrix-demo.component.html',
})
export class DarkMatrixDemoComponent {}`;

  readonly outlineMatricesTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-outline-matrix-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './outline-matrix-demo.component.html',
})
export class OutlineMatrixDemoComponent {}`;

  readonly logoInsideTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { lucide_shield_check } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-logo-inside-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './logo-inside-demo.component.html',
  providers: [provideOlIcons({ lucide_shield_check })],
})
export class LogoInsideDemoComponent {}`;

  readonly outlineToggleTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { lucide_plus } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-outline-toggle-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './outline-toggle-demo.component.html',
  providers: [provideOlIcons({ lucide_plus })],
})
export class OutlineToggleDemoComponent {
  readonly isOutline = signal<boolean>(false);

  toggleOutline(): void {
    this.isOutline.update(v => !v);
  }
}`;

  // API Reference Metadata
  readonly buttonProperties: DocApiProperty[] = [
    {
      name: 'color',
      type: "'brand' | 'secondary' | 'tertiary' | 'ghost' | 'success' | 'danger' | 'warning' | 'purple' | 'dark' | 'light'",
      default: "'brand'",
      description: 'Bảng màu trạng thái theo Figma Ôn Luyện Design System (Node 2542:21012).',
    },
    {
      name: 'focusColor',
      type: 'ButtonColor | null',
      default: 'null',
      description: 'Ghi đè màu vòng focus. Để trống sẽ giữ màu focus mặc định của nút.',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'base' | 'l' | 'xl'",
      default: "'base'",
      description:
        'Nút có chữ cao 28 · 36 · 40 · 48 · 52px; nút chỉ-icon vuông 32 · 36 · 40 · 44 · 48px. Figma đặt tên cỡ thứ tư là l, không phải lg.',
    },
    {
      name: 'pill',
      type: 'boolean',
      default: 'false',
      description: 'Bo tròn hoàn toàn (rounded-full) theo ma trận thiết kế Pill buttons.',
    },
    {
      name: 'outline',
      type: 'boolean',
      default: 'false',
      description: 'Chế độ viền màu trong suốt.',
    },
    {
      name: 'iconOnly',
      type: 'boolean',
      default: 'false',
      description: 'Tỉ lệ vuông 1:1 hoặc hình tròn chuyên dụng cho nút chỉ có icon.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Kích hoạt hiệu ứng con quay spinner và tự động disable nút.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hóa nút theo chuẩn Figma (#F3F4F6 bg, #99A1AF text, chặn click).',
    },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      default: "'button'",
      description: 'Thuộc tính type native của thẻ button.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description:
        'Nhãn trợ năng. BẮT BUỘC khi nút chỉ có icon, nếu không trình đọc màn hình không gọi được tên nút.',
    },
    {
      name: 'ariaExpanded',
      type: 'input<boolean | null>',
      default: 'null',
      description:
        'Trạng thái gập/mở của vùng nút này điều khiển. Đặt [attr.aria-expanded] thẳng lên <ol-button> thì thuộc tính dừng ở thẻ bọc, không tới <button> bên trong — trình đọc màn hình đọc <button>.',
    },
    {
      name: 'ariaControls',
      type: 'input<string>',
      default: "''",
      description: 'id của vùng nội dung nút này điều khiển. Cùng lý do với ariaExpanded.',
    },
    {
      name: 'align',
      type: "input<'center' | 'start'>",
      default: "'center'",
      description:
        'start = nút dạng dòng trong danh sách: chữ canh trái, dài thì xuống dòng và nút cao theo. Thường đi với fullWidth.',
    },
    {
      name: 'active',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Đang bật: nền nhạt, chữ màu thương hiệu, thay màu của color. Chỉ là hình thức, nút kiểu công tắc vẫn cần ariaPressed.',
    },
    {
      name: 'dashed',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Viền đứt, nền trong, cho nút mời thêm điều kiện hay thêm mục. Có active thì viền liền.',
    },
    {
      name: 'disabledReason',
      type: 'input<string>',
      default: "''",
      description:
        'Lý do nút bị khóa, hiện ở tooltip. Có lý do thì nút khóa dùng aria-disabled thay cho disabled để vẫn nhận chuột và Tab; bấm không chạy.',
    },
    {
      name: 'fullWidth',
      type: 'input<boolean>',
      default: 'false',
      description: 'Nút rộng hết khối chứa. Đặt class w-full lên thẻ ol-button chỉ giãn thẻ ngoài.',
    },
    {
      name: 'ariaPressed',
      type: 'input<boolean | null>',
      default: 'null',
      description: 'Trạng thái bật/tắt cho nút kiểu công tắc. Cùng lý do với ariaExpanded.',
    },
    {
      name: 'popoverTarget',
      type: 'input<string | null>',
      default: 'null',
      description:
        'ID phần tử native Popover API (chuyển xuống thuộc tính popovertarget của <button> bên trong).',
    },
    {
      name: 'popoverTargetAction',
      type: "input<'toggle' | 'show' | 'hide' | null>",
      default: 'null',
      description: 'Hành động popover khi bấm nút (toggle / show / hide).',
    },
  ];

  readonly popoverHtml = `<ol-button color="secondary" popoverTarget="user-menu">
  <ol-icon leftIcon name="user-circle" />
  Mở popover gốc
</ol-button>
<div id="user-menu" popover>Nội dung popover...</div>

<!-- Tăng vùng chạm qua biến CSS --ol-btn-min-h (tự bật ở data-theme="tieu-hoc") -->
<div style="--ol-btn-min-h: 48px">
  <ol-button color="brand">Chạm lớn</ol-button>
</div>`;

  readonly buttonEvents: DocApiEvent[] = [
    {
      name: 'btnClick',
      type: 'MouseEvent',
      description:
        'Sự kiện kích hoạt khi người dùng nhấn chuột vào nút (chỉ phát khi không disabled).',
    },
  ];

  readonly downloadProperties: DocApiProperty[] = [
    {
      name: 'store',
      type: "'appstore' | 'googleplay'",
      default: "'appstore'",
      description: 'Cửa hàng ứng dụng App Store hoặc Google Play.',
    },
    {
      name: 'theme',
      type: "'auto' | 'light' | 'dark'",
      default: "'auto'",
      description:
        'Chế độ giao diện: tự động theo theme hệ thống, hoặc ép cứng nền sáng (Light) / tối (Dark #1E293B).',
    },
    {
      name: 'href',
      type: 'string',
      default: "'#'",
      description: 'Đường dẫn liên kết tải ứng dụng.',
    },
    {
      name: 'target',
      type: 'string',
      default: "'_blank'",
      description: 'Thuộc tính target của thẻ liên kết.',
    },
  ];

  // ── Ma trận nút theo màu × kích thước ─────────────────────────────────────

  /**
   * Năm kích thước thật của `ol-button`, khớp `ButtonSize`. Chú thích px lấy
   * từ Figma.
   */
  readonly btnSizes = ['xs', 'sm', 'base', 'l', 'xl'];
  readonly btnSizeHints: Record<string, string> = {
    xs: '32px',
    sm: '36px',
    base: '40px',
    lg: '48px',
    xl: '52px',
  };

  /**
   * Bốn kiểu trình bày của một nút. Đây KHÔNG phải input của `ol-button` —
   * `iconOnly`, `disabled` là input thật, còn "hai icon" và "chỉ chữ" chỉ là
   * cách đặt nội dung vào slot `[leftIcon]`/`[rightIcon]`. Ma trận chia theo
   * kiểu trình bày để thấy hết tổ hợp, template tự chọn nhánh.
   */
  readonly btnLayouts = ['Hai icon', 'Chỉ chữ', 'Vô hiệu', 'Chỉ icon'];
}
