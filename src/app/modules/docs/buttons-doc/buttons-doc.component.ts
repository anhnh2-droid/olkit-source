import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import {
  ButtonComponent,
  ButtonColor,
  ButtonSize,
  DownloadAppButtonComponent,
  IconComponent,
} from '@edmicro/olkit';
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
    ButtonComponent,
    DownloadAppButtonComponent,
    DocExampleComponent,
    DocVariantMatrixComponent,
    DocApiTableComponent,
    DocPlaygroundComponent,
    IconComponent,
    FigmaLinkComponent,
    DocKhiNaoDungComponent,
  ],
  templateUrl: './buttons-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonsDocComponent {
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
      name: 'size',
      type: 'select',
      options: ['xs', 'sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
      hint: 'xs 32px · sm 36px · base 40px · lg 48px · xl 52px',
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
  ];

  /** Đọc giá trị hiện tại từ playground để bind vào ol-button xem trước. */
  readonly pgState = signal<Record<string, string | number | boolean>>({
    color: 'brand',
    size: 'base',
    pill: false,
    outline: false,
    iconOnly: false,
    leftIcon: '',
    rightIcon: '',
    loading: false,
    disabled: false,
  });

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
  readonly buttonTs = `import { Component } from '@angular/core';
import { ButtonComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-button-demo',
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: './button-demo.component.html',
})
export class ButtonDemoComponent {
  handleClick(event: MouseEvent): void {
    console.log('Button clicked:', event);
  }
}`;

  readonly downloadAppTs = `import { Component } from '@angular/core';
import { DownloadAppButtonComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-download-app-demo',
  standalone: true,
  imports: [DownloadAppButtonComponent],
  templateUrl: './download-app-demo.component.html',
})
export class DownloadAppDemoComponent {}`;

  readonly buttonInteractiveTs = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-interactive-button-demo',
  standalone: true,
  imports: [ButtonComponent],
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
  <svg leftIcon class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button text
  <svg rightIcon class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>

<ol-button [pill]="true" color="secondary" size="base">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button text
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>

<!-- Circle Icon Button ([pill]="true" [iconOnly]="true") -->
<ol-button [pill]="true" [iconOnly]="true" size="base" color="secondary">
  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
</ol-button>`;

  // 3. Green / Success Matrix Code Snippets
  readonly greenMatrixCode = `<!-- Green / Success (Figma fill #007A55, hover #006045, active #004D37) -->
<ol-button [pill]="true" color="success" size="xs">Button text</ol-button>
<ol-button [pill]="true" color="success" size="sm">Button text</ol-button>
<ol-button [pill]="true" color="success" size="base">Button text</ol-button>
<ol-button [pill]="true" color="success" size="lg">Button text</ol-button>
<ol-button [pill]="true" color="success" size="xl">Button text</ol-button>`;

  // 4. Crimson / Danger Matrix Code Snippets
  readonly redMatrixCode = `<!-- Crimson Red / Danger (Figma fill #C70036, hover #A50036, active #85002C) -->
<ol-button [pill]="true" color="danger" size="xs">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="sm">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="base">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="lg">Button text</ol-button>
<ol-button [pill]="true" color="danger" size="xl">Button text</ol-button>`;

  // 5. Orange / Warning Matrix Code Snippets
  readonly orangeMatrixCode = `<!-- Orange / Warning (Figma fill #FF5A1F, hover #D03801, active #B43403) -->
<ol-button [pill]="true" color="warning" size="xs">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="sm">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="base">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="lg">Button text</ol-button>
<ol-button [pill]="true" color="warning" size="xl">Button text</ol-button>`;

  // 6. Brand Primary Blue Full Matrix Code Snippets
  readonly brandMatrixCode = `<!-- Brand Primary Blue (Figma fill #2B4182 / brand-700) -->
<!-- Row 1: Left + Right Icons across 5 sizes + Circle Icon -->
<ol-button [pill]="true" color="brand" size="base">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button text
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>

<!-- Row 2: Left Icon Only -->
<ol-button [pill]="true" color="brand" size="base">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button text
</ol-button>

<!-- Row 3: Right Icon Only -->
<ol-button [pill]="true" color="brand" size="base">
  Button text
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>

<!-- Row 4: Disabled State -->
<ol-button [pill]="true" color="brand" size="base" [disabled]="true">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button text
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>`;

  // Frame 1, Frame 3 & Contextual Action Buttons
  readonly frame1And3Code = `<!-- Figma Frame 1: Directional Action Buttons -->
<ol-button [pill]="false" color="secondary" size="base">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  Button
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
  Button
</ol-button>

<!-- Figma Frame 3: Document & Refresh Buttons -->
<ol-button [pill]="false" color="secondary" size="base">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
  Nút bấm
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  Nút bấm
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
</ol-button>
<ol-button [pill]="false" color="secondary" size="base">
  Làm mới
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
</ol-button>

<!-- Real-world Action Buttons in Figma: Bắt đầu, Thoát, Phóng to, Thu nhỏ -->
<ol-button [pill]="false" color="brand" size="lg">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Bắt đầu
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>
<ol-button [pill]="false" color="secondary" size="lg">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Thoát
  <svg rightIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>
<ol-button [pill]="false" color="secondary" size="xs">
  <svg leftIcon class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>
  Phóng to
</ol-button>
<ol-button [pill]="false" color="secondary" size="xs">
  <svg leftIcon class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
  Thu nhỏ
</ol-button>`;

  // 7. Ghost Transparent Matrix Code Snippets
  readonly ghostMatrixCode = `<!-- Ghost Transparent (Figma fill transparent, hover #F3F4F6, text #4A5565) -->
<ol-button color="ghost" size="xs">Button text</ol-button>
<ol-button color="ghost" size="sm">Button text</ol-button>
<ol-button color="ghost" size="base">Button text</ol-button>
<ol-button color="ghost" size="lg">Button text</ol-button>
<ol-button color="ghost" size="xl">Button text</ol-button>`;

  // 8. Dark Slate Matrix Code Snippets
  readonly darkMatrixCode = `<!-- Dark / Slate (#1E2939, text white) -->
<ol-button color="dark" size="xs">Button text</ol-button>
<ol-button color="dark" size="sm">Button text</ol-button>
<ol-button color="dark" size="base">Button text</ol-button>
<ol-button color="dark" size="lg">Button text</ol-button>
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
  <svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L2 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-10-3z"/>
  </svg>
</ol-button>`;

  // 11. Icon Only & Shapes
  readonly iconOnlyCode = `<!-- Circle Icons (Pill = True) vs Rounded Square Icons (Pill = False) -->
<ol-button [pill]="true" [iconOnly]="true" size="base" color="brand">
  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
</ol-button>

<ol-button [pill]="false" [iconOnly]="true" size="base" color="secondary">
  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
</ol-button>`;

  // 13. Outline Toggle Stability Test (Regression: border-box size shift fix)
  readonly outlineToggleCode = `<!-- Bật/tắt outline không được làm kích thước nút / icon bị nhảy -->
<ol-button color="brand" size="base" [outline]="isOutline()">Brand</ol-button>
<ol-button color="secondary" size="base" [outline]="isOutline()">Secondary</ol-button>
<ol-button color="danger" size="base" [outline]="isOutline()">Danger</ol-button>

<ol-button color="brand" size="base" [iconOnly]="true" [outline]="isOutline()">
  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
  </svg>
</ol-button>`;

  // API Reference Metadata
  readonly buttonProperties: DocApiProperty[] = [
    {
      name: 'color',
      type: "'brand' | 'secondary' | 'tertiary' | 'ghost' | 'success' | 'danger' | 'warning' | 'purple' | 'dark' | 'light'",
      default: "'brand'",
      description: 'Bảng màu trạng thái theo Figma Ôn Luyện Design System (Node 2542:21012).',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description:
        '5 kích thước chuẩn Figma: xs (32px), sm (36px), md (40px), lg (44px), xl (48px).',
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
  ];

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
  readonly btnSizes = ['xs', 'sm', 'base', 'lg', 'xl'];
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
