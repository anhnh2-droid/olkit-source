import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlButton } from '@edmicro/olkit/button';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_delete, lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-tooltip-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlTooltipDirective,
    OlIcon,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './tooltip-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_delete, lucide_info })],
})
export class TooltipDocComponent {
  // Playground
  readonly tooltipContent = signal<string>('Lưu câu hỏi vào mục yêu thích (Ctrl + S)');
  readonly tooltipPosition = signal<'top' | 'bottom' | 'left' | 'right'>('top');
  readonly tooltipTheme = signal<'subtle' | 'dark' | 'light' | 'brand'>('subtle');
  readonly tooltipDelay = signal<number>(150);
  readonly tooltipArrow = signal<boolean>(true);

  // 1. Basic Tooltip
  readonly basicHtml = `<button 
  type="button" 
  olTooltip="Lưu câu hỏi vào đề thi yêu thích" 
  class="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand transition">
  Hover vào đây
</button>`;

  readonly basicTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

@Component({
  selector: 'app-basic-tooltip-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective],
  templateUrl: './basic-tooltip-demo.html',
})
export class BasicTooltipDemoComponent {}`;

  // 2. Positions
  readonly positionsHtml = `<!-- Top (Mặc định) -->
<ol-button color="secondary" size="sm" olTooltip="Vị trí phía trên" tooltipPosition="top">
  Phía trên (Top)
</ol-button>

<!-- Bottom -->
<ol-button color="secondary" size="sm" olTooltip="Vị trí phía dưới" tooltipPosition="bottom">
  Phía dưới (Bottom)
</ol-button>

<!-- Left -->
<ol-button color="secondary" size="sm" olTooltip="Vị trí bên trái" tooltipPosition="left">
  Bên trái (Left)
</ol-button>

<!-- Right -->
<ol-button color="secondary" size="sm" olTooltip="Vị trí bên phải" tooltipPosition="right">
  Bên phải (Right)
</ol-button>`;

  readonly positionsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button'
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

@Component({
  selector: 'app-tooltip-positions-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective, OlButton],
  templateUrl: './tooltip-positions-demo.html',
})
export class TooltipPositionsDemoComponent {}`;

  // 3. Themes
  readonly themesHtml = `<!-- Subtle (MẶC ĐỊNH, không cần truyền tooltipTheme) — nền Primary 50 -->
<button type="button" olTooltip="Nộp bài trước 23:59">Subtle (mặc định)</button>

<!-- Dark Theme -->
<button type="button" olTooltip="Giao diện nền tối cổ điển" tooltipTheme="dark" class="px-3 py-2 bg-dark text-white rounded-lg">
  Dark Theme
</button>

<!-- Light Theme -->
<button type="button" olTooltip="Giao diện nền sáng viền nhẹ" tooltipTheme="light" class="px-3 py-2 bg-neutral-primary text-heading border border-default rounded-lg">
  Light Theme
</button>

<!-- Brand Theme -->
<button type="button" olTooltip="Giao diện tông màu xanh thương hiệu" tooltipTheme="brand" class="px-3 py-2 bg-brand text-white rounded-lg">
  Brand Theme
</button>`;

  readonly themesTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

@Component({
  selector: 'app-tooltip-themes-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective],
  templateUrl: './tooltip-themes-demo.html',
})
export class TooltipThemesDemoComponent {}`;

  // 4. Delay
  readonly delayHtml = `<!-- Không trễ (0ms) -->
<ol-button color="secondary" size="sm" olTooltip="Xuất hiện tức thì" [tooltipDelay]="0">
  Hiện ngay (0ms)
</ol-button>

<!-- Mặc định (150ms) -->
<ol-button color="secondary" size="sm" olTooltip="Độ trễ tiêu chuẩn" [tooltipDelay]="150">
  Tiêu chuẩn (150ms)
</ol-button>

<!-- Trễ 500ms -->
<ol-button color="secondary" size="sm" olTooltip="Độ trễ dài 500ms" [tooltipDelay]="500">
  Trễ chậm (500ms)
</ol-button>`;

  readonly delayTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button'
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

@Component({
  selector: 'app-tooltip-delay-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective, OlButton],
  templateUrl: './tooltip-delay-demo.html',
})
export class TooltipDelayDemoComponent {}`;

  // 5. Icon Buttons & Badges
  // ── 6. Nội dung dài ────────────────────────────────────────────────
  /**
   * Ba mức độ dài, để so cạnh nhau.
   *
   * Tách thành hằng số chứ không viết thẳng vào template: chuỗi 160 ký tự
   * nhồi vào thuộc tính làm dòng HTML dài gấp ba, prettier ngắt xuống dòng và
   * chuỗi mang thêm khoảng trắng thừa.
   */
  readonly shortTip = 'Lưu vào đề thi';

  readonly longTip =
    'Câu hỏi này đã được dùng trong 12 đề thi thử của ba trường khác nhau trong học kỳ vừa qua, nên học sinh có thể đã gặp.';

  /** Một từ liền không dấu cách — `break-words` phải cắt giữa từ. */
  readonly urlTip =
    'https://onluyen.vn/de-thi/toan-hoc-lop-12-chuyen-de-ham-so-bac-hai-va-do-thi-nam-2026';

  readonly longTextHtml = `<!-- Ngắn: hộp ôm sát chữ, max-w-xs chỉ là giới hạn TRÊN -->
<ol-button [olTooltip]="shortTip">Chú thích ngắn</ol-button>

<!-- Dài: tự xuống dòng trong 320px, không kéo một hàng ra ngoài màn -->
<ol-button [olTooltip]="longTip">Chú thích dài</ol-button>

<!-- URL không dấu cách: break-words cắt giữa từ -->
<ol-button [olTooltip]="urlTip">URL không dấu cách</ol-button>`;

  readonly realWorldHtml = `<div class="flex items-center gap-3">
  <!-- Nút Icon xóa -->
  <button 
    type="button" 
    olTooltip="Xóa câu hỏi khỏi đề thi" 
    tooltipPosition="top"
    class="p-2 text-fg-danger hover:bg-danger-soft/40 rounded-lg transition">
    <ol-icon name="trash" [size]="20" />
  </button>

  <!-- Badge điểm số -->
  <span 
    olTooltip="Điểm thi thử cao nhất toàn trường" 
    tooltipTheme="brand"
    class="px-2.5 py-1 bg-success-soft text-fg-success-strong text-xs font-bold rounded-full cursor-help">
    9.8 / 10
  </span>
</div>`;

  readonly realWorldTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { lucide_delete, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-tooltip-realworld-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective, OlIcon],
  templateUrl: './tooltip-realworld-demo.html',
})
export class TooltipRealworldDemoComponent {}`;

  // API Table Properties
  readonly tooltipComponentApiProperties: DocApiProperty[] = [
    {
      name: 'content',
      type: 'string',
      description: 'BẮT BUỘC. Nội dung chữ trong bong bóng gợi ý.',
    },
    {
      name: 'theme',
      type: "'subtle' | 'dark' | 'light' | 'brand'",
      default: "'subtle'",
      description: 'Bảng màu của bong bóng. subtle = nền Primary 50.',
    },
    {
      name: 'tooltipId',
      type: 'string',
      default: "''",
      description: 'Id của bong bóng, dùng để phần tử kích hoạt trỏ aria-describedby tới.',
    },
    {
      name: 'arrow',
      type: 'boolean',
      default: 'true',
      description: 'Vẽ mũi nhọn chỉ về phần tử kích hoạt.',
    },
    {
      name: 'instant',
      type: 'boolean',
      default: 'false',
      description: 'Hiện ngay, không chạy hiệu ứng vào — dùng khi thay chỗ tooltip vừa tắt.',
    },
  ];

  readonly tooltipApiProperties: DocApiProperty[] = [
    {
      name: 'olTooltip',
      type: 'string',
      default: "''",
      description: 'Nội dung câu giải thích ngắn gọn hiển thị trong tooltip (bắt buộc).',
    },
    {
      name: 'tooltipPosition',
      type: "'top' | 'bottom' | 'left' | 'right'",
      default: "'top'",
      description: 'Hướng hiển thị của tooltip neo theo vị trí phần tử kích hoạt.',
    },
    {
      name: 'tooltipTheme',
      type: "'subtle' | 'dark' | 'light' | 'brand'",
      default: "'subtle'",
      description:
        'Tông màu: subtle (mặc định — nền Primary 50, chữ/viền xanh thương hiệu), dark (nền tối), light (nền trắng viền nhẹ), brand (nền xanh đặc). Cả bốn tự đổi theo chế độ tối.',
    },
    {
      name: 'tooltipDelay',
      type: 'number',
      default: '150',
      description:
        'Thời gian trễ (mili-giây) trước khi hiển thị nhằm tránh giật lag khi rê chuột lướt qua.',
    },
    {
      name: 'tooltipArrow',
      type: 'boolean',
      default: 'true',
      description: 'Hiển thị mũi tên tam giác nhỏ định vị chỉ về phía phần tử neo.',
    },
    {
      name: 'tooltipDisabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hóa việc hiển thị tooltip.',
    },
  ];

  /**
   * `olTooltip` là DIRECTIVE gắn lên phần tử bất kỳ, không phải component — nên
   * playground đặt `tag` là `button` và các control ánh xạ sang thuộc tính của
   * directive.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'olTooltip', type: 'text', value: 'Nộp bài trước 23:59', default: '' },
    {
      name: 'tooltipPosition',
      type: 'select',
      options: ['top', 'bottom', 'left', 'right'],
      value: 'top',
      default: 'top',
    },
    {
      name: 'tooltipTheme',
      type: 'select',
      options: ['subtle', 'dark', 'light', 'brand'],
      value: 'subtle',
      default: 'subtle',
    },
    { name: 'tooltipDelay', type: 'number', value: 150, default: 150, min: 0, max: 1000 },
    { name: 'tooltipArrow', type: 'boolean', value: true, default: true },
    { name: 'tooltipDisabled', type: 'boolean', value: false, default: false },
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
}
