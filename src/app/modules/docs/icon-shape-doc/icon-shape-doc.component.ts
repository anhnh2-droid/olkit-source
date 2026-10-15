import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {  } from '@edmicro/olkit';
import { OlIconShape, IconShapeColor, IconShapeSize, IconShapeType, OlIcon, OlIconStack, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_play_linear } from '@edmicro/olkit-icons/solar';
import { lucide_chart_bar } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';

@Component({
  selector: 'app-icon-shape-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlIconShape,
    DocPlaygroundComponent,
    OlIcon,
    DocExampleComponent,
    DocVariantMatrixComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocWhenToUseComponent,
    OlIconStack,
  ],
  providers: [
    provideOlIcons({
      solar_play_linear,
      lucide_chart_bar,
    }),
  ],
  templateUrl: './icon-shape-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconShapeDocComponent {
  // ── ol-icon-stack ────────────────────────────────────────────────
  readonly stackHtml = `<!-- Nơi gọi chỉ việc đặt icon vào; cỡ, bo góc và vòng viền
     do component áp lên con qua biến thể *: của Tailwind. -->
<ol-icon-stack size="base" counter="+3">
  <ol-icon name="document" />
  <ol-icon name="play" />
  <ol-icon name="chart-bar" />
</ol-icon-stack>

<!-- Logo tròn -->
<ol-icon-stack rounded="full"> … </ol-icon-stack>

<!-- Ô CUỐI nằm trên — dùng khi ô cuối là thứ cần nhấn -->
<ol-icon-stack [reverse]="true"> … </ol-icon-stack>`;

  /** Thuộc tính đem ra chỉnh — khớp API thật của ol-icon-shape. */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'icon',
      type: 'icon',
      value: 'star-shine',
      default: '',
      hint: 'Bấm để chọn từ 443 icon nội bộ',
    },
    {
      name: 'type',
      type: 'select',
      options: ['circle', 'square'],
      value: 'circle',
      default: 'circle',
    },
    {
      name: 'size',
      type: 'select',
      options: ['xs', 'sm', 'base', 'lg', 'xl', '2xl'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'color',
      type: 'select',
      options: ['brand', 'white', 'dark', 'red', 'gray', 'green', 'yellow'],
      value: 'brand',
      default: 'brand',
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

  readonly sizes: IconShapeSize[] = ['xs', 'sm', 'base', 'lg', 'xl', '2xl'];

  /**
   * Kích thước thật của khung và icon bên trong, theo Figma #1149:56578.
   * Trước đây viết bằng sáu khối `@if (sz === '...')` lặp nguyên xi ở CẢ HAI
   * bảng Circle và Square — sửa một giá trị phải sửa hai chỗ.
   */
  readonly sizeHints: Record<string, string> = {
    xs: '16px (icon 10)',
    sm: '24px (icon 16)',
    base: '36px (icon 20)',
    lg: '48px (icon 28)',
    xl: '64px (icon 36)',
    '2xl': '96px (icon 56)',
  };
  readonly colors: IconShapeColor[] = ['green', 'red', 'brand', 'yellow', 'gray', 'dark', 'white'];
  readonly types: IconShapeType[] = ['circle', 'square'];

  // Playground state
  readonly selectedType = signal<IconShapeType>('circle');
  readonly selectedSize = signal<IconShapeSize>('lg');
  readonly selectedColor = signal<IconShapeColor>('brand');
  readonly selectedIcon = signal<string>('lucide:flame');

  // TS Code Snippets
  readonly iconShapeTs = `import { Component } from '@angular/core';
import { OlIconShape } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-icon-shape-demo',
  standalone: true,
  imports: [OlIconShape],
  templateUrl: './icon-shape-demo.component.html',
})
export class IconShapeDemoComponent {}`;

  readonly statCardsTs = `import { Component } from '@angular/core';
import { OlIconShape } from '@edmicro/olkit-icons';;
import { solar_chart_linear, solar_play_linear } from '@edmicro/olkit-icons/solar';
import { lucide_check, lucide_clock, lucide_play } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-stat-cards-demo',
  standalone: true,
  imports: [OlIconShape],
  templateUrl: './stat-cards-demo.component.html',
})
export class StatCardsDemoComponent {}`;

  // `materialsTs` đã gỡ: nội dung TRÙNG HỆT `statCardsTs`, chỉ khác tên
  // class trong ví dụ. Demo 6 dùng chung một khối mã cho cả hai mẫu.

  readonly matrixCode = `<!-- Ma trận đầy đủ 6 kích thước x 7 màu sắc cho Circle & Square -->
<ol-icon-shape type="circle" size="lg" color="green" icon="star" />
<ol-icon-shape type="circle" size="lg" color="red" icon="star" />
<ol-icon-shape type="circle" size="lg" color="brand" icon="star" />
<ol-icon-shape type="circle" size="lg" color="yellow" icon="star" />
<ol-icon-shape type="circle" size="lg" color="gray" icon="star" />
<ol-icon-shape type="circle" size="lg" color="dark" icon="star" />
<ol-icon-shape type="circle" size="lg" color="white" icon="star" />

<ol-icon-shape type="square" size="lg" color="green" icon="star" />
<ol-icon-shape type="square" size="lg" color="red" icon="star" />
<ol-icon-shape type="square" size="lg" color="brand" icon="star" />
<ol-icon-shape type="square" size="lg" color="yellow" icon="star" />
<ol-icon-shape type="square" size="lg" color="gray" icon="star" />
<ol-icon-shape type="square" size="lg" color="dark" icon="star" />
<ol-icon-shape type="square" size="lg" color="white" icon="star" />`;

  readonly sizesCode = `<!-- 6 kích cỡ chuẩn Figma: xs (16px), sm (24px), base (36px), lg (48px), xl (64px), 2xl (96px) -->
<ol-icon-shape size="xs" icon="star" color="brand" />   <!-- Khung 16px, icon 10px -->
<ol-icon-shape size="sm" icon="star" color="brand" />   <!-- Khung 24px, icon 16px -->
<ol-icon-shape size="base" icon="star" color="brand" /> <!-- Khung 36px, icon 20px -->
<ol-icon-shape size="lg" icon="star" color="brand" />   <!-- Khung 48px, icon 28px -->
<ol-icon-shape size="xl" icon="star" color="brand" />   <!-- Khung 64px, icon 36px -->
<ol-icon-shape size="2xl" icon="star" color="brand" />  <!-- Khung 96px, icon 56px -->`;

  readonly colorsCode = `<!-- 7 tông màu theo ngữ cảnh Figma -->
<ol-icon-shape size="lg" icon="star" color="green" />   <!-- Green: Thành công (#ECFDF5, icon #007A55) -->
<ol-icon-shape size="lg" icon="star" color="red" />     <!-- Red: Lỗi / Quá hạn (#FEF0F2, icon #C70036) -->
<ol-icon-shape size="lg" icon="star" color="brand" />   <!-- Brand: Thương hiệu (#F5F8FF, icon #2B4182) -->
<ol-icon-shape size="lg" icon="star" color="yellow" />  <!-- Yellow: Cảnh báo (#FFF8F1, icon #FF5A1F) -->
<ol-icon-shape size="lg" icon="star" color="gray" />    <!-- Gray: Trung tính (#F3F4F6, icon #4A5565) -->
<ol-icon-shape size="lg" icon="star" color="dark" />    <!-- Dark: Tối nổi bật (#1E2939, icon #FFFFFF) -->
<ol-icon-shape size="lg" icon="star" color="white" />   <!-- White: Trắng viền xám (#FFFFFF, viền #E5E7EB) -->`;

  readonly typesCode = `<!-- 2 hình dạng: Circle (Tròn) & Square (Bo góc) -->
<ol-icon-shape type="circle" size="lg" icon="star" color="brand" />
<ol-icon-shape type="square" size="lg" icon="star" color="brand" />`;

  readonly statCardsCode = `<!-- Mẫu A: Thẻ thống kê bảng điều khiển giáo viên -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  <!-- Thẻ 1: Tổng học sinh -->
  <div
    class="p-5 bg-neutral-primary rounded-md border border-default flex items-center gap-4 shadow-xs"
  >
    <ol-icon-shape size="lg" type="circle" color="brand" icon="user" />
    <div>
      <p class="text-xs text-body-subtle font-medium">Tổng học sinh</p>
      <h4 class="text-xl font-bold text-heading">1,248</h4>
    </div>
  </div>

  <!-- Thẻ 2: Bài đã chấm xong -->
  <div
    class="p-5 bg-neutral-primary rounded-md border border-default flex items-center gap-4 shadow-xs"
  >
    <ol-icon-shape size="lg" type="circle" color="green" icon="check" />
    <div>
      <p class="text-xs text-body-subtle font-medium">Bài đã chấm xong</p>
      <h4 class="text-xl font-bold text-heading">98.5%</h4>
    </div>
  </div>

  <!-- Thẻ 3: Bài tập quá hạn -->
  <div
    class="p-5 bg-neutral-primary rounded-md border border-default flex items-center gap-4 shadow-xs"
  >
    <ol-icon-shape size="lg" type="circle" color="red" icon="clock" />
    <div>
      <p class="text-xs text-body-subtle font-medium">Bài tập quá hạn</p>
      <h4 class="text-xl font-bold text-heading">12 bài</h4>
    </div>
  </div>

  <!-- Thẻ 4: Học sinh giỏi -->
  <div
    class="p-5 bg-neutral-primary rounded-md border border-default flex items-center gap-4 shadow-xs"
  >
    <ol-icon-shape size="lg" type="circle" color="yellow" icon="star" />
    <div>
      <p class="text-xs text-body-subtle font-medium">Học sinh giỏi</p>
      <h4 class="text-xl font-bold text-heading">342 em</h4>
    </div>
  </div>
</div>

<!-- Mẫu B: Biểu tượng loại học liệu (Square Shape) -->
<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
  <div class="flex items-center gap-3 p-3.5 bg-neutral-secondary/60 rounded-md border border-default">
    <ol-icon-shape size="base" type="square" color="red" icon="download" />
    <div class="flex-1 min-w-0">
      <div class="text-sm font-semibold text-heading truncate">Video bài giảng lý thuyết</div>
      <div class="text-xs text-body-subtle">Thời lượng 24 phút · HD 1080p</div>
    </div>
  </div>

  <div class="flex items-center gap-3 p-3.5 bg-neutral-secondary/60 rounded-md border border-default">
    <ol-icon-shape size="base" type="square" color="brand" icon="bookmark" />
    <div class="flex-1 min-w-0">
      <div class="text-sm font-semibold text-heading truncate">Đề thi thử THPT Quốc Gia</div>
      <div class="text-xs text-body-subtle">50 câu trắc nghiệm · 90 phút</div>
    </div>
  </div>

  <div class="flex items-center gap-3 p-3.5 bg-neutral-secondary/60 rounded-md border border-default">
    <ol-icon-shape size="base" type="square" color="green" icon="download" />
    <div class="flex-1 min-w-0">
      <div class="text-sm font-semibold text-heading truncate">Tài liệu tham khảo đính kèm</div>
      <div class="text-xs text-body-subtle">PDF tài liệu · 4.8 MB</div>
    </div>
  </div>

  <div class="flex items-center gap-3 p-3.5 bg-neutral-secondary/60 rounded-md border border-default">
    <ol-icon-shape size="base" type="square" color="yellow" icon="bookmark" />
    <div class="flex-1 min-w-0">
      <div class="text-sm font-semibold text-heading truncate">Phiếu bài tập luyện tập nhanh</div>
      <div class="text-xs text-body-subtle">20 câu bài tập về nhà</div>
    </div>
  </div>
</div>`;

  // `materialsCode` đã GỘP vào `statCardsCode`: demo 6 dựng cả Mẫu A và
  // Mẫu B nhưng `doc-example` chỉ nhận MỘT `htmlCode`, nên tách hai chuỗi
  // thì nửa sau không bao giờ hiện ra cho người đọc copy.

  readonly iconStackApiProperties: DocApiProperty[] = [
    {
      name: 'size',
      type: "input<'sm' | 'base' | 'lg'>",
      default: "'base'",
      description: 'Đổi cả cỡ ô con, khoảng chồng lẫn cỡ chữ ô đếm.',
    },
    {
      name: 'rounded',
      type: "input<'lg' | 'full'>",
      default: "'lg'",
      description: "Bo góc từng ô. 'full' cho logo tròn, 'lg' cho biểu tượng vuông.",
    },
    {
      name: 'reverse',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Lật thứ tự chồng: ô CUỐI nằm trên. Làm bằng flex-row-reverse chứ không z-index — z-index cần stacking context và hỏng khi component nằm trong phần tử có transform hay opacity.',
    },
    {
      name: 'counter',
      type: 'input<string | number | null>',
      default: 'null',
      description: 'Số đếm "+N" ở cuối dải. null thì không vẽ.',
    },
    {
      name: 'counterAriaLabel',
      type: 'input<string>',
      default: "'mục khác'",
      description: 'Nhãn trợ năng của ô đếm.',
    },
  ];

  readonly iconShapeApiProperties: DocApiProperty[] = [
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description: 'Tên biểu tượng (icon) hiển thị bên trong khung.',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl'",
      default: "'base'",
      description:
        'Kích cỡ khung: xs (20px), sm (32px), base (40px), lg (48px), xl (56px), 2xl (80px).',
    },
    {
      name: 'color',
      type: "'brand' | 'white' | 'dark' | 'red' | 'gray' | 'green' | 'yellow'",
      default: "'brand'",
      description: 'Màu nền và màu biểu tượng bên trong.',
    },
    {
      name: 'type',
      type: "'circle' | 'square'",
      default: "'circle'",
      description:
        'Hình dạng khung biểu tượng: tròn (circle) hoặc vuông bo góc 12px (square). Bo góc KHÔNG đổi theo size — Figma dùng 12px cho cả sáu cỡ.',
    },
  ];
}
