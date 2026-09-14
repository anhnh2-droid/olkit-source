import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlTooltipDirective, IconComponent } from '@edmicro/olkit';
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
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocKhiNaoDungComponent,
  ],
  templateUrl: './tooltip-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipDocComponent {
  // Playground
  readonly tooltipContent = signal<string>('Lưu câu hỏi vào mục yêu thích (Ctrl + S)');
  readonly tooltipPosition = signal<'top' | 'bottom' | 'left' | 'right'>('top');
  readonly tooltipTheme = signal<'dark' | 'light' | 'brand'>('dark');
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
import { OlTooltipDirective } from '@edmicro/olkit';

@Component({
  selector: 'app-basic-tooltip-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective],
  templateUrl: './basic-tooltip-demo.html',
})
export class BasicTooltipDemoComponent {}`;

  // 2. Positions
  readonly positionsHtml = `<!-- Top (Mặc định) -->
<button type="button" olTooltip="Vị trí phía trên" tooltipPosition="top" class="px-3 py-2 border border-default-medium rounded-lg">
  Phía trên (Top)
</button>

<!-- Bottom -->
<button type="button" olTooltip="Vị trí phía dưới" tooltipPosition="bottom" class="px-3 py-2 border border-default-medium rounded-lg">
  Phía dưới (Bottom)
</button>

<!-- Left -->
<button type="button" olTooltip="Vị trí bên trái" tooltipPosition="left" class="px-3 py-2 border border-default-medium rounded-lg">
  Bên trái (Left)
</button>

<!-- Right -->
<button type="button" olTooltip="Vị trí bên phải" tooltipPosition="right" class="px-3 py-2 border border-default-medium rounded-lg">
  Bên phải (Right)
</button>`;

  readonly positionsTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTooltipDirective } from '@edmicro/olkit';

@Component({
  selector: 'app-tooltip-positions-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective],
  templateUrl: './tooltip-positions-demo.html',
})
export class TooltipPositionsDemoComponent {}`;

  // 3. Themes
  readonly themesHtml = `<!-- Dark Theme (Mặc định) -->
<button type="button" olTooltip="Giao diện nền tối cổ điển" tooltipTheme="dark" class="px-3 py-2 bg-neutral-inverse text-white rounded-lg">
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
import { OlTooltipDirective } from '@edmicro/olkit';

@Component({
  selector: 'app-tooltip-themes-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective],
  templateUrl: './tooltip-themes-demo.html',
})
export class TooltipThemesDemoComponent {}`;

  // 4. Delay
  readonly delayHtml = `<!-- Không trễ (0ms) -->
<button type="button" olTooltip="Xuất hiện tức thì" [tooltipDelay]="0" class="px-3 py-2 border border-default-medium rounded-lg">
  Hiện ngay (0ms)
</button>

<!-- Mặc định (150ms) -->
<button type="button" olTooltip="Độ trễ tiêu chuẩn" [tooltipDelay]="150" class="px-3 py-2 border border-default-medium rounded-lg">
  Tiêu chuẩn (150ms)
</button>

<!-- Trễ 500ms -->
<button type="button" olTooltip="Độ trễ dài 500ms" [tooltipDelay]="500" class="px-3 py-2 border border-default-medium rounded-lg">
  Trễ chậm (500ms)
</button>`;

  readonly delayTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTooltipDirective } from '@edmicro/olkit';

@Component({
  selector: 'app-tooltip-delay-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective],
  templateUrl: './tooltip-delay-demo.html',
})
export class TooltipDelayDemoComponent {}`;

  // 5. Icon Buttons & Badges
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
import { OlTooltipDirective, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-tooltip-realworld-demo',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective, IconComponent],
  templateUrl: './tooltip-realworld-demo.html',
})
export class TooltipRealworldDemoComponent {}`;

  // API Table Properties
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
      type: "'dark' | 'light' | 'brand'",
      default: "'dark'",
      description: 'Tông màu sắc hiển thị (Nền tối dark, Nền sáng light, Nền xanh brand).',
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
      options: ['dark', 'light', 'brand'],
      value: 'dark',
      default: 'dark',
    },
    { name: 'tooltipDelay', type: 'number', value: 150, default: 150, min: 0, max: 1000 },
    { name: 'tooltipArrow', type: 'boolean', value: true, default: true },
    { name: 'tooltipDisabled', type: 'boolean', value: false, default: false },
  ];

  readonly pgState = signal<Record<string, string | number | boolean>>({});
}
