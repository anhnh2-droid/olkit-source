import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlToggle, OlIcon } from '@edmicro/olkit';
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
  selector: 'app-toggle-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlToggle,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './toggle-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleDocComponent {
  /** `ToggleSize` chỉ có hai bậc: `base` và `lg` — không có `sm`/`md`. */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Nhận thông báo', default: '' },
    { name: 'description', type: 'text', value: '', default: '' },
    { name: 'size', type: 'select', options: ['base', 'lg'], value: 'base', default: 'base' },
    {
      name: 'color',
      type: 'select',
      options: ['brand', 'orange', 'green', 'red'],
      value: 'brand',
      default: 'brand',
    },
    { name: 'checked', type: 'boolean', value: true, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'justifyBetween', type: 'boolean', value: false, default: false },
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

  readonly matrixColors = ['brand', 'orange', 'green', 'red'];
  readonly matrixSizes = ['base', 'lg'];

  readonly toggleColorHints: Record<string, string> = {
    brand: 'Mặc định — bật/tắt tính năng',
    orange: 'Cảnh báo nhẹ khi bật',
    green: 'Nhấn mạnh trạng thái tốt',
    red: 'Thao tác nguy hiểm khi bật',
  };

  // Toggle states
  readonly toggleBasic1 = signal<boolean>(true);
  readonly toggleBasic2 = signal<boolean>(false);
  readonly toggleDesc = signal<boolean>(true);

  // Colors
  readonly colorBrand = signal<boolean>(true);
  readonly colorOrange = signal<boolean>(true);
  readonly colorGreen = signal<boolean>(true);
  readonly colorRed = signal<boolean>(true);

  // Sizes
  readonly sizeSm = signal<boolean>(true);
  readonly sizeMd = signal<boolean>(true);

  // Settings row
  readonly setting2FA = signal<boolean>(true);
  readonly settingNotify = signal<boolean>(false);
  readonly settingSound = signal<boolean>(true);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { OlToggle } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlToggle],
  template: \`...\`
})
export class MyComponent {
  readonly isEnabled = signal(true);
}`;

  readonly basicHtml = `<!-- Toggle cơ bản & có mô tả -->
<ol-toggle label="Bật âm thanh hiệu ứng" [(checked)]="toggle1" />
<ol-toggle 
  label="Tự động nộp bài" 
  description="Hệ thống sẽ tự động thu bài thi khi đồng hồ đếm ngược về 00:00." 
  [(checked)]="toggle2" 
/>
<ol-toggle [disabled]="true" [checked]="true" label="Tính năng VIP (Khóa)" />`;

  readonly colorsHtml = `<!-- Các biến thể màu sắc theo Theme -->
<ol-toggle color="brand" label="Màu thương hiệu (Brand #2B4182)" [(checked)]="colorBrand" />
<ol-toggle color="orange" label="Màu cam (Orange #FF8A4C)" [(checked)]="colorOrange" />
<ol-toggle color="green" label="Màu xanh lá (Green #16A34A)" [(checked)]="colorGreen" />
<ol-toggle color="red" label="Màu đỏ (Red #E7000B)" [(checked)]="colorRed" />`;

  readonly sizesHtml = `<!-- Ba cấp kích thước: sm, md, lg -->
<ol-toggle size="base" label="Kích thước chuẩn (base)" [(checked)]="sizeSm" />
<ol-toggle size="lg" label="Kích thước lớn (lg)" [(checked)]="sizeMd" />`;

  readonly settingsRowHtml = `<!-- Hàng cài đặt (Settings Row Layout) -->
<div class="p-4 border border-default rounded-md flex items-center justify-between">
  <div>
    <h4 class="text-sm font-semibold text-heading">Xác thực 2 bước (2FA)</h4>
    <p class="text-xs text-body-subtle">Bảo vệ tài khoản bằng mã bảo mật SMS khi đăng nhập trên thiết bị mới</p>
  </div>
  <ol-toggle [(checked)]="setting2FA" />
</div>`;

  readonly toggleApiProperties: DocApiProperty[] = [
    {
      name: 'checked',
      type: 'model<boolean>',
      default: 'false',
      description: 'Trạng thái bật/tắt của công tắc (two-way binding hoặc ngModel / formControl).',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề hiển thị cạnh công tắc.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Đoạn diễn giải chi tiết bên dưới tiêu đề.',
    },
    {
      name: 'size',
      type: "'base' | 'lg'",
      default: "'base'",
      description: 'Kích cỡ công tắc: base (44x24px), lg (56x28px).',
    },
    {
      name: 'color',
      type: "'brand' | 'orange' | 'green' | 'red'",
      default: "'brand'",
      description: 'Màu nền của track khi ở trạng thái Bật (On).',
    },
    {
      name: 'justifyBetween',
      type: 'input<boolean>',
      default: 'false',
      description: 'Tự động dàn đều nhãn sang trái và nút bật/tắt sang phải.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa tương tác công tắc.',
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
      description: 'Tên trợ năng khi công tắc không có nhãn nhìn thấy được.',
    },
  ];
}
