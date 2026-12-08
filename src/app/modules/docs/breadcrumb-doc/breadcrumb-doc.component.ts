import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';
import {
  BREADCRUMB_SIZES,
  BreadcrumbSize,
  OlBreadcrumb,
  OlBreadcrumbItem,
} from '@edmicro/olkit/breadcrumb';
import { OlButton } from '@edmicro/olkit/button';
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_chevron_down,
  lucide_chevron_left,
  lucide_chevron_right,
  lucide_info,
} from '@edmicro/olkit-icons/lucide';
import { solar_database_linear, solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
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
  selector: 'app-breadcrumb-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlBreadcrumb,
    OlBreadcrumbItem,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    OlButton,
    OlButtonGroup,
    OlBadge,
    DocWhenToUseComponent,
  ],
  templateUrl: './breadcrumb-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_chevron_down,
      lucide_chevron_left,
      lucide_chevron_right,
      lucide_info,
      solar_database_linear,
      solar_monitor_linear,
    }),
  ],
})
export class BreadcrumbDocComponent {
  // ── Tắt dấu ngăn ─────────────────────────────────────────────────
  readonly separatorFlagHtml = `<!-- Mỗi mục tự vẽ dấu ngăn phía TRƯỚC nó,
     nên mục đầu tiên không có. -->
<ol-breadcrumb>
  <ol-breadcrumb-item href="#">Lớp học</ol-breadcrumb-item>
  <ol-breadcrumb-item href="#">Toán 12</ol-breadcrumb-item>

  <!-- Tắt để mục này dính liền mục trước -->
  <ol-breadcrumb-item [showSeparator]="false" [active]="true">
    <ol-badge color="success" size="sm">Đã nộp</ol-badge>
  </ol-breadcrumb-item>
</ol-breadcrumb>`;

  /**
   * `contained` là **bí danh** của `variant="background"`, không phải trục riêng —
   * đọc từ chú thích ngay trong `breadcrumb.component.ts`. Không đưa vào
   * playground để khỏi có hai nút bấm cùng làm một việc.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'variant',
      type: 'select',
      options: ['default', 'background'],
      value: 'default',
      default: 'default',
    },
    {
      name: 'separator',
      type: 'select',
      options: ['chevron', 'slash', 'arrow', 'dot'],
      value: 'chevron',
      default: 'chevron',
      hint: 'Ký hiệu ngăn giữa các mục',
    },
    {
      name: 'size',
      type: 'select',
      options: ['xs', 'sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
      hint: 'Cỡ chữ, icon, dấu ngăn và khoảng cách đổi cùng nhau',
    },
    { name: 'contained', type: 'boolean', value: false, default: false },
    /*
     * Hai control dưới đây thuộc `ol-breadcrumb-item`, KHÔNG phải
     * `ol-breadcrumb`. Gộp chung một playground vì hai component luôn dùng
     * kèm nhau, và tách ra thành hai bảng điều khiển thì người đọc phải nhớ
     * mục nào ăn theo bảng nào.
     */
    {
      name: 'itemClickable',
      type: 'boolean',
      value: true,
      default: true,
      hint: 'Tắt: chặng giữa vẫn là liên kết nhưng bấm không chuyển trang',
    },
    {
      name: 'itemDisabled',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Bật: chặng giữa bỏ hẳn thẻ <a>, không Tab tới được',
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

  readonly matrixVariants = [
    'default',
    'background',
    'with-dropdown',
    'with-group-buttons',
    'only-buttons',
    'with-badge',
  ];
  readonly matrixSeparators = ['chevron', 'slash', 'arrow', 'dot'];

  readonly variantHints: Record<string, string> = {
    default: 'Chữ trần, không nền',
    background: 'Có nền — dùng khi đặt trên ảnh hoặc vùng màu',
  };

  // ── Kích thước ─────────────────────────────────────────────────
  /** Lấy từ `BREADCRUMB_SIZES` — thêm cỡ ở thư viện là ví dụ tự có thêm hàng. */
  readonly breadcrumbSizes = Object.keys(BREADCRUMB_SIZES) as BreadcrumbSize[];

  readonly sizeHints: Record<BreadcrumbSize, string> = {
    xs: 'Chữ 10px — chú thích, thẻ nhỏ',
    sm: 'Chữ 12px — bảng, khung phụ',
    base: 'Chữ 14px — mặc định, đầu trang',
    lg: 'Chữ 16px — trang nội dung rộng',
    xl: 'Chữ 18px — tiêu đề lớn, màn trình chiếu',
  };

  readonly sizeCode = `<!-- size đặt trên ol-breadcrumb; mọi mục con tự theo -->
<ol-breadcrumb size="xs">…</ol-breadcrumb>
<ol-breadcrumb size="sm">…</ol-breadcrumb>
<ol-breadcrumb>…</ol-breadcrumb>  <!-- base, mặc định -->
<ol-breadcrumb size="lg">…</ol-breadcrumb>

<ol-breadcrumb size="xl">
  <ol-breadcrumb-item routerLink="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item routerLink="/luyen-thi">Luyện thi THPT</ol-breadcrumb-item>
  <ol-breadcrumb-item routerLink="/luyen-thi/toan">Toán 12</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Đề thi thử lần 2</ol-breadcrumb-item>
</ol-breadcrumb>

<!-- Ghi đè riêng một mục: size trên ol-breadcrumb-item thắng cỡ của cha -->
<ol-breadcrumb size="sm">
  <ol-breadcrumb-item routerLink="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true" size="base">Đề thi thử lần 2</ol-breadcrumb-item>
</ol-breadcrumb>`;

  readonly sizeTs = `import { Component } from '@angular/core';
import {
  BREADCRUMB_SIZES,
  BreadcrumbSize,
  OlBreadcrumb,
  OlBreadcrumbItem,
} from '@edmicro/olkit/breadcrumb';

@Component({
  selector: 'app-breadcrumb-size-example',
  standalone: true,
  imports: [OlBreadcrumb, OlBreadcrumbItem],
  templateUrl: './breadcrumb-size-example.component.html',
})
export class BreadcrumbSizeExampleComponent {
  // BREADCRUMB_SIZES là bảng token của từng cỡ (chữ, icon, khoảng cách, đệm)
  readonly sizes = Object.keys(BREADCRUMB_SIZES) as BreadcrumbSize[];
}`;

  // 1. Default & Background Code & TS
  /**
   * Mã mẫu RIÊNG cho ví dụ 6 "Mục Đường Dẫn Đơn".
   *
   * Trước đây nó dùng chung `defaultAndBackgroundCode` với ví dụ 1, nhưng ví
   * dụ 6 là BẢNG ĐỐI CHIẾU ba trạng thái dựng bằng thẻ thô — mã mẫu của ví
   * dụ 1 tả một `ol-breadcrumb` hoàn chỉnh, không dính gì tới nó
   * (BUG-023 §1).
   */
  readonly itemStatesCode = `<!-- Ba trạng thái của MỘT mục, dựng thẳng bằng thẻ thô để
     thấy rõ khác biệt. Dùng thật thì đặt trong thẻ ol-breadcrumb. -->

<!-- Initial -->
<div class="flex items-center gap-1.5 text-sm text-body font-medium">
  <ol-icon name="home" size="sm" />
  <span>Trang chủ</span>
  <ol-icon name="chevron-right" size="xs" class="text-fg-disabled" />
</div>

<!-- Hover: đổi màu chữ + gạch chân -->
<div class="flex items-center gap-1.5 text-sm text-fg-brand font-medium underline">
  <ol-icon name="home" size="sm" />
  <span>Trang chủ</span>
</div>

<!-- Current: đậm, không bấm được -->
<span class="text-sm font-semibold text-heading" aria-current="page">Chi tiết</span>`;

  readonly defaultAndBackgroundCode = `<!-- 1.1 Type = Default (Figma #1148:31318) -->
<ol-breadcrumb variant="default">
  <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/exercises">Bài tập</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/students">Học sinh</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Tất cả học sinh</ol-breadcrumb-item>
</ol-breadcrumb>

<!-- 1.2 Type = Background (Figma #1148:31343) -->
<ol-breadcrumb variant="background">
  <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/exercises">Bài tập</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/students">Học sinh</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Tất cả học sinh</ol-breadcrumb-item>
</ol-breadcrumb>`;

  readonly defaultAndBackgroundTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBreadcrumb, OlBreadcrumbItem } from '@edmicro/olkit/breadcrumb';

@Component({
  selector: 'app-default-breadcrumb-example',
  standalone: true,
  imports: [CommonModule, OlBreadcrumb, OlBreadcrumbItem],
  templateUrl: './default-breadcrumb-example.component.html'
})
export class DefaultBreadcrumbExampleComponent {}`;

  // 2. With Dropdown Code & TS
  readonly withDropdownCode = `<!-- Type = With dropdown (Figma #1148:31323) -->
<ol-breadcrumb>
  <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/settings">Cài đặt</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/database">Cơ sở dữ liệu</ol-breadcrumb-item>
  <li class="inline-flex items-center">
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-secondary rounded-md border border-default text-xs font-medium text-body shadow-2xs hover:bg-neutral-tertiary"
    >
      <ol-icon name="database" size="xs" />
      <span>Ôn Luyện</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
  </li>
</ol-breadcrumb>`;

  readonly withDropdownTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlBreadcrumb, OlBreadcrumbItem } from '@edmicro/olkit/breadcrumb'
import { OlButton } from '@edmicro/olkit/button'
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-breadcrumb-dropdown-example',
  standalone: true,
  imports: [CommonModule, OlBreadcrumb, OlBreadcrumbItem, OlIcon],
  templateUrl: './breadcrumb-dropdown-example.component.html'
})
export class BreadcrumbDropdownExampleComponent {}`;

  // 3. With Group Buttons Code & TS
  readonly withGroupButtonsCode = `<!-- Type = With group buttons (Figma #1148:31334) -->
<div class="flex items-center gap-3">
  <!-- Điều hướng nút nhóm Trước / Sau -->
  <div class="inline-flex rounded-md shadow-2xs border border-default overflow-hidden divide-x divide-default">
    <button type="button" class="px-2.5 py-1.5 bg-neutral-secondary text-body hover:bg-neutral-tertiary">
      <ol-icon name="chevron-left" size="xs" />
    </button>
    <button type="button" class="px-2.5 py-1.5 bg-neutral-secondary text-body hover:bg-neutral-tertiary">
      <ol-icon name="chevron-right" size="xs" />
    </button>
  </div>

  <ol-breadcrumb>
    <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
    <ol-breadcrumb-item href="/settings">Cài đặt</ol-breadcrumb-item>
    <ol-breadcrumb-item [current]="true">Cài đặt tài khoản</ol-breadcrumb-item>
  </ol-breadcrumb>
</div>`;

  readonly withGroupButtonsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlBreadcrumb, OlBreadcrumbItem } from '@edmicro/olkit/breadcrumb'
import { OlButton } from '@edmicro/olkit/button'
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-breadcrumb-group-buttons-example',
  standalone: true,
  imports: [CommonModule, OlBreadcrumb, OlBreadcrumbItem, OlIcon],
  templateUrl: './breadcrumb-group-buttons-example.component.html'
})
export class BreadcrumbGroupButtonsExampleComponent {}`;

  // 4. Only Buttons Code & TS
  readonly onlyButtonsCode = `<!-- Type = Only buttons (Figma #1148:31339) -->
<ol-breadcrumb>
  <li class="inline-flex items-center gap-1.5">
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-heading hover:bg-neutral-tertiary"
    >
      <ol-icon name="code-file" size="xs" />
      <span>onluyen.vn</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
    <ol-icon name="chevron-right" size="xs" class="text-fg-disabled" />
  </li>

  <li class="inline-flex items-center">
    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-secondary rounded-md border border-default text-xs font-medium text-heading shadow-2xs hover:bg-neutral-tertiary"
    >
      <ol-icon name="database" size="xs" />
      <span>Danh mục</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
  </li>
</ol-breadcrumb>`;

  readonly onlyButtonsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBreadcrumb } from '@edmicro/olkit/breadcrumb';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-breadcrumb-only-buttons-example',
  standalone: true,
  imports: [CommonModule, OlBreadcrumb, OlIcon],
  templateUrl: './breadcrumb-only-buttons-example.component.html'
})
export class BreadcrumbOnlyButtonsExampleComponent {}`;

  // 5. With Badge Code & TS
  readonly pgClickCount = signal(0);

  /**
   * Câu chú thích dưới playground. Để trong `computed()` chứ KHÔNG viết ba
   * ngôi lồng nhau thẳng trong interpolation: chuỗi nhiều dòng có dấu `}` làm
   * Angular tưởng đang đóng khối `@if`, build đỏ ở "NG5002: Unexpected closing
   * block" — lỗi hiện ở thẻ `</p>` chẳng liên quan.
   */
  readonly pgClickHint = computed(() => {
    const state = this.pgState();
    if (state['itemDisabled']) return 'đang disabled — không có thẻ <a>, bấm không ăn';
    return state['itemClickable']
      ? 'clickable bật — bấm là chuyển trang'
      : 'clickable tắt — vẫn là liên kết, bấm không chuyển trang';
  });

  readonly blockedClickCount = signal(0);

  readonly clickableCode = `<ol-breadcrumb>
  <ol-breadcrumb-item routerLink="/" icon="home">Trang chủ</ol-breadcrumb-item>

  <!-- Vẫn là liên kết (Tab tới được, trình đọc màn hình đọc là liên kết)
       nhưng bấm KHÔNG điều hướng — nơi dùng tự quyết qua (itemClick). -->
  <ol-breadcrumb-item
    routerLink="/bai-tap"
    [clickable]="false"
    (itemClick)="confirmBeforeLeaving()"
  >Bài đang soạn</ol-breadcrumb-item>

  <ol-breadcrumb-item [current]="true">Câu 3</ol-breadcrumb-item>
</ol-breadcrumb>`;

  readonly clickableTs = `readonly blockedClickCount = signal(0);

confirmBeforeLeaving(): void {
  // Nơi dùng tự quyết: hỏi xác nhận, lưu nháp, rồi mới điều hướng.
  this.blockedClickCount.update((n) => n + 1);
}`;

  readonly disabledCode = `<ol-breadcrumb>
  <ol-breadcrumb-item routerLink="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <!-- Chặng khoá: không sinh thẻ a, mang aria-disabled, không Tab tới được -->
  <ol-breadcrumb-item [disabled]="true">Khối 12 (chưa có quyền)</ol-breadcrumb-item>
  <ol-breadcrumb-item href="#">Toán</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Hàm số</ol-breadcrumb-item>
</ol-breadcrumb>`;

  readonly withBadgeCode = `<!-- Type = With badge (Figma #1148:31328) -->
<ol-breadcrumb>
  <ol-breadcrumb-item href="/onluyen">onluyen.vn</ol-breadcrumb-item>
  <ol-breadcrumb-item href="/dev">phát triển</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Vấn đề #312</ol-breadcrumb-item>

  <li class="inline-flex items-center gap-2 ml-1">
    <span class="inline-flex items-center px-1.5 py-0.5 rounded-md bg-brand-softer border border-brand-subtle text-fg-brand-strong text-xs font-medium">
      tài liệu
    </span>

    <button
      type="button"
      class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-secondary rounded-md border border-default text-xs font-medium text-body shadow-2xs hover:bg-neutral-tertiary"
    >
      <ol-icon name="code-file" size="xs" />
      <span>Sửa lỗi #6597</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
  </li>
</ol-breadcrumb>`;

  readonly withBadgeTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlBreadcrumb, OlBreadcrumbItem } from '@edmicro/olkit/breadcrumb'
import { OlButton } from '@edmicro/olkit/button'
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { solar_database_linear, solar_monitor_linear } from '@edmicro/olkit-icons/solar';
import { lucide_chevron_down, lucide_chevron_left, lucide_chevron_right, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-breadcrumb-with-badge-example',
  standalone: true,
  imports: [CommonModule, OlBreadcrumb, OlBreadcrumbItem, OlIcon],
  templateUrl: './breadcrumb-with-badge-example.component.html'
})
export class BreadcrumbWithBadgeExampleComponent {}`;

  // API Reference definitions
  readonly breadcrumbApiProperties: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'default' | 'background'",
      default: "'default'",
      description:
        'Kiểu tô: default (chữ trần) hoặc background (bọc khung nền). Bốn dạng khác trong Figma (With dropdown, With badge, With group buttons, Only buttons) là CÁCH DÙNG chứ không phải kiểu tô — dựng bằng nội dung lồng, xem bốn ví dụ bên dưới.',
    },
    {
      name: 'separator',
      type: "'chevron' | 'slash' | 'arrow' | 'dot'",
      default: "'chevron'",
      description: 'Ký hiệu phân cách giữa các cấp (mặc định mũi tên angle-right).',
    },
    {
      name: 'size',
      type: "input<'xs' | 'sm' | 'base' | 'lg' | 'xl'>",
      default: "'base'",
      description:
        'Kích thước: cỡ chữ (10 · 12 · 14 · 16 · 18px), icon, dấu ngăn, khoảng cách giữa các chặng và đệm của variant="background" đổi cùng nhau. base giữ đúng giao diện trước khi có input này. Mọi ol-breadcrumb-item con tự theo, trừ mục có size riêng. Kiểu BreadcrumbSize và bảng token BREADCRUMB_SIZES được xuất từ @edmicro/olkit/breadcrumb.',
    },
    {
      name: 'contained',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bọc trong khung màu xám nhạt (tương đương variant="background").',
    },
  ];

  readonly breadcrumbItemApiProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề văn bản hiển thị (prop Text trong Figma).',
    },
    {
      name: 'icon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên biểu tượng (như icon "home" trang chủ).',
    },
    {
      name: 'routerLink',
      type: 'input<string | any[] | null>',
      default: 'null',
      description: 'Đường dẫn router Angular để điều hướng trang.',
    },
    {
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description: 'Đường dẫn liên kết URL HTML tiêu chuẩn.',
    },
    {
      name: 'current',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Đánh dấu cấp trang hiện tại (tự động gắn aria-current="page" và tắt dấu phân cách).',
    },
    {
      name: 'status',
      type: "'initial' | 'hover' | 'active'",
      default: "'initial'",
      description: 'Trạng thái hiển thị theo Figma (Initial, Hover, Active).',
    },
    {
      name: 'showSeparator',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật/tắt biểu tượng phân cách theo sau mục tab.',
    },
    {
      name: 'active',
      type: 'boolean',
      default: 'false',
      description: 'Đánh dấu mục cuối — trang hiện tại; mục này không còn là liên kết bấm được.',
    },
    {
      name: 'separator',
      type: "'chevron' | 'slash' | 'arrow' | 'dot' | null",
      default: 'null',
      description: 'Dấu phân cách riêng cho mục này, thắng separator của breadcrumb cha.',
    },
    {
      name: 'size',
      type: "input<'xs' | 'sm' | 'base' | 'lg' | 'xl' | null>",
      default: 'null',
      description:
        'Kích thước riêng cho mục này. Để null thì theo size của ol-breadcrumb cha (đứng ngoài breadcrumb thì là base).',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Chặng không bấm được — không sinh thẻ a, mang aria-disabled, chữ đổi sang màu khoá. Khác current: current là trang đang đứng, disabled là chặng có tồn tại nhưng không đi tới được. Figma chưa vẽ trạng thái này.',
    },
    {
      name: 'clickable',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Cho phép bấm để chuyển trang hay không. Tắt thì chặng VẪN là thẻ a có href — Tab tới được, trình đọc màn hình vẫn đọc là liên kết, vẫn xem được đích ở thanh trạng thái — chỉ không tự điều hướng. Khác disabled: disabled bỏ hẳn thẻ a. Dùng khi cần hỏi xác nhận trước khi rời trang đang sửa dở.',
    },
    {
      name: 'itemClick',
      type: 'output<MouseEvent>',
      default: '—',
      description:
        'Phát khi bấm vào chặng, kể cả khi clickable=false. Nhờ vậy nơi dùng chặn điều hướng mặc định rồi tự quyết: hỏi xác nhận, lưu nháp, hay điều hướng bằng đường khác.',
    },
  ];
}
