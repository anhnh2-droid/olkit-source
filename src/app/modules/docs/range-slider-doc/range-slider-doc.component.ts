import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlRange } from '@edmicro/olkit/forms-range';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_type } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-range-slider-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlRange,
    OlIcon,
    DocExampleComponent,
    DocPlaygroundComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './range-slider-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_type })],
})
export class RangeSliderDocComponent {
  // ── Hai khe hai đầu thanh ────────────────────────────────────────
  readonly fontSize = signal<number>(16);
  readonly difficulty = signal<number>(40);

  readonly slotsHtml = `<!-- Khe nằm NGOÀI vùng kéo nên không cản thao tác -->
<ol-range [(value)]="coChu" [min]="12" [max]="24">
  <ol-icon slot="prefix" name="lucide_type" [size]="14" />
  <ol-icon slot="suffix" name="lucide_type" [size]="22" />
</ol-range>

<ol-range [(value)]="doKho" [min]="0" [max]="100">
  <span slot="prefix">Dễ</span>
  <span slot="suffix">Khó</span>
</ol-range>`;

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', label: 'Nhãn', type: 'text', value: 'Mức độ khó', default: '' },
    { name: 'value', label: 'Giá trị', type: 'number', value: 50, default: 50, min: 0, max: 100 },
    { name: 'min', label: 'Nhỏ nhất', type: 'number', value: 0, default: 0 },
    { name: 'max', label: 'Lớn nhất', type: 'number', value: 100, default: 100 },
    { name: 'step', label: 'Bước nhảy', type: 'number', value: 1, default: 1, min: 1 },
    {
      name: 'dualRange',
      label: 'Hai đầu kéo',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Bật thì đọc minValue/maxValue thay cho value.',
    },
    {
      name: 'minValue',
      label: 'Đầu dưới (hai đầu kéo)',
      type: 'number',
      value: 20,
      default: 20,
      hint: 'Chỉ có tác dụng khi bật Hai đầu kéo.',
    },
    {
      name: 'maxValue',
      label: 'Đầu trên (hai đầu kéo)',
      type: 'number',
      value: 80,
      default: 80,
      hint: 'Chỉ có tác dụng khi bật Hai đầu kéo.',
    },
    { name: 'showValue', label: 'Hiện giá trị', type: 'boolean', value: true, default: false },
    { name: 'showTooltip', label: 'Hiện tooltip', type: 'boolean', value: false, default: false },
    {
      name: 'showMinMaxLabels',
      label: 'Hiện mốc hai đầu',
      type: 'boolean',
      value: false,
      default: false,
    },
    { name: 'unit', label: 'Đơn vị', type: 'text', value: '', default: '' },
    { name: 'helperText', label: 'Chữ gợi ý', type: 'text', value: '', default: '' },
    { name: 'disabled', label: 'Vô hiệu', type: 'boolean', value: false, default: false },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: khởi tạo rỗng thì lượt render
   * đầu tiên mọi input nhận `undefined`.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  // Single sliders
  readonly volumeVal = signal<number>(75);
  readonly progressVal = signal<number>(50);
  readonly brightnessVal = signal<number>(90);

  // Dual / Range sliders
  readonly priceMin = signal<number>(250000);
  readonly priceMax = signal<number>(750000);
  readonly scoreMin = signal<number>(6);
  readonly scoreMax = signal<number>(9);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { OlRange } from '@edmicro/olkit/forms-range';
import { lucide_info, lucide_type } from '@edmicro/olkit-icons/lucide';
import { lucide_type } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlRange],
  template: \`...\`
})
export class MyRangeComponent {
  readonly val = signal(50);
  readonly minVal = signal(6);
  readonly maxVal = signal(9);
}`;

  readonly singleHtml = `<!-- Slider đơn kèm bong bóng giá trị Tooltip & Mốc Min/Max -->
<ol-range 
  label="Âm lượng bài giảng" 
  [(value)]="volumeVal" 
  [min]="0" 
  [max]="100" 
  [showValue]="true" 
  [showTooltip]="true" 
  [showMinMaxLabels]="true" 
  unit="%" 
/>`;

  readonly dualHtml = `<!-- Dual Range Slider chọn khoảng điểm hoặc giá tiền -->
<ol-range 
  label="Khoảng điểm mục tiêu THPT" 
  [dualRange]="true" 
  [(minValue)]="scoreMin" 
  [(maxValue)]="scoreMax" 
  [min]="0" 
  [max]="10" 
  [step]="0.5" 
  [showValue]="true" 
  [showMinMaxLabels]="true" 
  unit=" điểm" 
/>`;

  readonly rangeApiProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'model<number>',
      default: '50',
      description: 'Giá trị hiện tại của thanh trượt đơn (two-way binding hoặc CVA).',
    },
    {
      name: 'minValue',
      type: 'model<number>',
      default: '20',
      description: 'Giá trị chặn dưới khi bật chế độ Dual Range (dualRange="true").',
    },
    {
      name: 'maxValue',
      type: 'model<number>',
      default: '80',
      description: 'Giá trị chặn trên khi bật chế độ Dual Range (dualRange="true").',
    },
    {
      name: 'dualRange',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật chế độ thanh trượt 2 đầu chọn khoảng giá trị.',
    },
    {
      name: 'min',
      type: 'input<number>',
      default: '0',
      description: 'Giá trị tối thiểu của thang đo.',
    },
    {
      name: 'max',
      type: 'input<number>',
      default: '100',
      description: 'Giá trị tối đa của thang đo.',
    },
    {
      name: 'step',
      type: 'input<number>',
      default: '1',
      description: 'Bước nhảy giá trị mỗi lần kéo hoặc ấn phím mũi tên.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề hiển thị phía trên thanh trượt.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả hướng dẫn phía dưới thanh trượt.',
    },
    {
      name: 'showValue',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị giá trị số hiện tại góc trên bên phải.',
    },
    {
      name: 'showTooltip',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị bong bóng giá trị nổi bám theo nút kéo.',
    },
    {
      name: 'showMinMaxLabels',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị 2 mốc giá trị Min và Max dưới chân thanh trượt.',
    },
    {
      name: 'unit',
      type: 'input<string>',
      default: "''",
      description: 'Đơn vị đo hiển thị kèm số (ví dụ: "%", " điểm", " đ").',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa tương tác thanh trượt.',
    },
    {
      name: 'id',
      type: 'string',
      default: "''",
      description: 'Id của ô nhập. Bỏ trống thì component tự sinh id tăng dần để gắn nhãn.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "''",
      description:
        'Tên trợ năng khi KHÔNG có `label`. Ở chế độ `dualRange`, tên này được ghép với vai trò từng tay trượt — `<label for>` chỉ nối được MỘT trong hai.',
    },
  ];
}
