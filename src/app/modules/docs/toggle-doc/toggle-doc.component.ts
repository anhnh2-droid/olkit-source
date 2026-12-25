import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlToggle } from '@edmicro/olkit/forms-toggle';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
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
    OlSegmented,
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
  providers: [provideOlIcons({ lucide_info })],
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

  // Segmented
  readonly modeOptions: SegmentedOption[] = [
    { value: 'toggle', label: 'Bật tắt' },
    { value: 'mode-a', label: 'Chế độ A' },
    { value: 'mode-b', label: 'Chế độ B' },
  ];
  readonly viewOptions: SegmentedOption[] = [
    { value: 'list', label: 'Danh sách', icon: 'lucide:layout-list' },
    { value: 'grid', label: 'Lưới', icon: 'lucide:layout-grid' },
  ];
  readonly rangeOptions: SegmentedOption[] = [
    { value: 'week', label: 'Tuần' },
    { value: 'month', label: 'Tháng' },
    { value: 'year', label: 'Năm học', disabled: true },
  ];
  /** Mỗi mục một màu theo nghĩa — chỉ tô khi đang chọn. */
  readonly workspaceOptions: SegmentedOption[] = [
    { value: 'MANAGING', label: 'Quản trị' },
    { value: 'TEACHING', label: 'Giảng dạy' },
  ];
  readonly workspace = signal<string | number | null>('MANAGING');
  readonly gradeOptions: SegmentedOption[] = [
    { value: 'pass', label: 'Đạt', icon: 'lucide:check', color: 'success' },
    { value: 'retry', label: 'Làm lại', color: 'warning' },
    { value: 'fail', label: 'Chưa đạt', icon: 'lucide:x', color: 'danger' },
    { value: 'draft', label: 'Nháp', color: 'brand' },
    { value: 'none', label: 'Chưa chấm', color: 'neutral' },
  ];
  readonly grade = signal<string | number | null>('pass');
  readonly mode = signal<string | number | null>('toggle');
  readonly view = signal<string | number | null>('list');
  readonly range = signal<string | number | null>('week');

  // Settings row
  readonly setting2FA = signal<boolean>(true);
  readonly settingNotify = signal<boolean>(false);
  readonly settingSound = signal<boolean>(true);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { OlToggle } from '@edmicro/olkit/forms-toggle';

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

  readonly segmentedHtml = `<ol-segmented
  [options]="modeOptions"
  [(value)]="mode"
  [fullWidth]="true"
  ariaLabel="Chế độ hoạt động"
/>

<!-- Các mục rộng bằng nhau, nhóm không giãn hết khung -->
<ol-segmented [options]="modeOptions" [(value)]="mode" [equalWidth]="true" ariaLabel="Chế độ" />

<!-- Có icon -->
<ol-segmented [options]="viewOptions" [(value)]="view" ariaLabel="Kiểu hiển thị" />

<!-- Chỉ icon, nhãn vào tooltip -->
<ol-segmented [options]="viewOptions" [(value)]="view" [iconOnly]="true" ariaLabel="Kiểu hiển thị" />

<!-- Màu theo nghĩa khi chọn -->
<ol-segmented [options]="gradeOptions" [(value)]="grade" ariaLabel="Kết quả chấm" />

<!-- Cỡ nhỏ, một mục bị khoá -->
<ol-segmented size="sm" [options]="rangeOptions" [(value)]="range" ariaLabel="Khoảng thời gian" />

<!-- Trong Reactive Forms -->
<ol-segmented [options]="modeOptions" [formControl]="modeControl" ariaLabel="Chế độ" />

<!-- Trên nền tối / màu: rãnh trong suốt lộ màu nền, mục chọn nền trắng -->
<ol-segmented variant="inverse" [options]="workspaceOptions" [(value)]="workspace" />`;

  readonly segmentedTs = `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlSegmented, ReactiveFormsModule],
  template: \`...\`,
})
export class MyComponent {
  readonly modeOptions: SegmentedOption[] = [
    { value: 'toggle', label: 'Bật tắt' },
    { value: 'mode-a', label: 'Chế độ A' },
    { value: 'mode-b', label: 'Chế độ B' },
  ];
  readonly viewOptions: SegmentedOption[] = [
    { value: 'list', label: 'Danh sách', icon: 'lucide:layout-list' },
    { value: 'grid', label: 'Lưới', icon: 'lucide:layout-grid' },
  ];
  readonly rangeOptions: SegmentedOption[] = [
    { value: 'week', label: 'Tuần' },
    { value: 'month', label: 'Tháng' },
    { value: 'year', label: 'Năm học', disabled: true },
  ];
  readonly gradeOptions: SegmentedOption[] = [
    { value: 'pass', label: 'Đạt', icon: 'lucide:check', color: 'success' },
    { value: 'retry', label: 'Làm lại', color: 'warning' },
    { value: 'fail', label: 'Chưa đạt', icon: 'lucide:x', color: 'danger' },
    { value: 'draft', label: 'Nháp', color: 'brand' },
    { value: 'none', label: 'Chưa chấm', color: 'neutral' },
  ];
  readonly grade = signal<string | number | null>('pass');
  readonly mode = signal<string | number | null>('toggle');
  readonly view = signal<string | number | null>('list');
  readonly range = signal<string | number | null>('week');
  readonly modeControl = new FormControl<string | number | null>('mode-a');
}`;

  readonly segmentedApiProperties: DocApiProperty[] = [
    {
      name: 'options',
      type: 'SegmentedOption[]',
      default: '[]',
      description: 'Danh sách lựa chọn, vẽ theo thứ tự trong mảng.',
    },
    {
      name: 'value',
      type: 'model<string | number | null>',
      default: 'null',
      description: 'Giá trị đang chọn (two-way binding, ngModel hoặc formControl). So bằng ===.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg'",
      default: "'base'",
      description:
        'Cỡ mục: sm cao 28px chữ 12px, base cao 32px chữ 14px, lg cao 44–48px (vùng chạm lớn cho cấp Tiểu học).',
    },
    {
      name: 'pill',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bo tròn dạng viên thuốc (rounded-full) cho cả rãnh và mục đang chọn.',
    },
    {
      name: 'fullWidth',
      type: 'input<boolean>',
      default: 'false',
      description: 'Giãn hết bề ngang khung, các mục chia đều.',
    },
    {
      name: 'disabled',
      type: 'model<boolean>',
      default: 'false',
      description: 'Khoá cả nhóm. Reactive Forms tự đặt qua control.disable().',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "''",
      description: 'Tên nhóm cho bộ đọc màn hình — nên đặt, vì nhóm không có nhãn nhìn thấy.',
    },
    {
      name: 'variant',
      type: "'default' | 'inverse'",
      default: "'default'",
      description:
        'Tông khung theo nền. default: rãnh xám, mục chọn nền trắng (nền sáng). inverse: cho nền tối / màu (vd. menu navy của ol-app-nav) — rãnh trắng 15% lộ màu nền, chữ mục chưa chọn trắng, mục chọn vẫn nền trắng với chữ brand-900 ghim (đọc được cả ở chế độ tối).',
    },
    {
      name: 'iconOnly',
      type: 'boolean',
      default: 'false',
      description:
        'Chỉ hiện icon, nhãn vào tooltip và trình đọc màn hình. Mục không có icon vẫn hiện chữ.',
    },
    {
      name: 'equalWidth',
      type: 'boolean',
      default: 'false',
      description: 'Các mục rộng bằng mục dài nhất, nhóm không giãn hết khung như fullWidth.',
    },
    {
      name: 'trackClass',
      type: 'string',
      default: "''",
      description:
        'Class màu nền tuỳ ý cho khung (rãnh), thay nền của variant — vd. "bg-brand". Mục đang chọn giữ nguyên.',
    },
  ];

  readonly segmentedOptionProperties: DocApiProperty[] = [
    {
      name: 'value',
      type: 'string | number',
      default: '—',
      description: 'Giá trị đổ vào model khi chọn.',
    },
    { name: 'label', type: 'string', default: '—', description: 'Chữ hiển thị trên mục.' },
    {
      name: 'icon',
      type: 'string',
      default: '—',
      description: 'Tên icon đặt trước chữ (tuỳ chọn).',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Khoá riêng mục này; phím mũi tên tự nhảy qua.',
    },
    {
      name: 'color',
      type: "'neutral' | 'brand' | 'success' | 'warning' | 'danger'",
      default: "'neutral'",
      description:
        'Màu mục KHI ĐANG CHỌN — cho lựa chọn mang nghĩa (Đạt / Chưa đạt). Nền nhạt + chữ đậm + viền cùng tông; tự đổi theo chế độ tối.',
    },
  ];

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
