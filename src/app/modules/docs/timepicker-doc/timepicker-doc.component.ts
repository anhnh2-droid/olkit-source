import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { mynaui_chevron_up } from '@edmicro/olkit-icons/mynaui';
import { OlModal } from '@edmicro/olkit/modal';
import { OlButton } from '@edmicro/olkit/button';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-timepicker-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlTimepicker,
    OlIcon,
    OlModal,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './timepicker-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ mynaui_chevron_up })],
})
export class TimepickerDocComponent {
  readonly floatingTimepickerHtml = `<ol-timepicker label="Giờ bắt đầu" [floatingLabel]="true" />
<ol-timepicker label="Giờ bắt đầu" [floatingLabel]="true" floatingVariant="filled" />
<ol-timepicker label="Giờ nộp" addonType="left" addonText="GMT+7" [floatingLabel]="true" floatingVariant="standard" />`;

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Giờ vào lớp', default: '' },
    { name: 'format', type: 'select', options: ['24h', '12h'], value: '24h', default: '24h' },
    {
      name: 'size',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'state',
      type: 'select',
      options: ['default', 'error', 'success'],
      value: 'default',
      default: 'default',
    },
    {
      name: 'addonType',
      type: 'select',
      options: ['none', 'left', 'right'],
      value: 'none',
      default: 'none',
      hint: 'Khối phụ dính bên cạnh ô nhập',
    },
    { name: 'minuteStep', type: 'number', value: 1, default: 1, min: 1, max: 30 },
    { name: 'showPresets', type: 'boolean', value: false, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'placeholder', type: 'text', value: '00:00', default: '00:00' },
    { name: 'readonly', type: 'boolean', value: false, default: false },
    { name: 'required', type: 'boolean', value: false, default: false },
    { name: 'showAsterisk', type: 'boolean', value: false, default: false },
    { name: 'value', type: 'text', value: '', default: '' },
    { name: 'addonText', type: 'text', value: '', default: '' },
    { name: 'helperText', type: 'text', value: '', default: '' },
    { name: 'errorText', type: 'text', value: '', default: '' },
    { name: 'addonIcon', type: 'icon', value: '', default: '' },
    { name: 'floatingLabel', type: 'boolean', value: false, default: false },
    {
      name: 'floatingVariant',
      type: 'select',
      options: ['outlined', 'filled', 'standard'],
      value: 'outlined',
      default: 'outlined',
    },
    {
      name: 'labelPosition',
      type: 'select',
      options: ['top', 'left'],
      value: 'top',
      default: 'top',
    },
    { name: 'labelWidth', type: 'text', value: '', default: '' },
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

  readonly matrixSizes = ['sm', 'base', 'lg', 'xl'];
  readonly matrixStates = ['default', 'error', 'success'];
  readonly matrixFormats = ['24h', '12h'];
  readonly matrixAddons = ['none', 'left', 'right'];

  readonly stateHints: Record<string, string> = {
    default: 'Viền xám, chưa xác thực',
    error: 'Viền đỏ — giá trị không hợp lệ',
    success: 'Viền xanh — đã xác thực xong',
  };

  // Time models
  readonly modalOpen = signal<boolean>(false);
  readonly modalTime = signal<string>('');

  readonly modalHtml = `<!-- appendTo mặc định LÀ 'body' — không phải truyền gì thêm.
     Modal tạo stacking context (z-index + backdrop-filter) nên z-index của
     lớp nổi không thoát ra được, và overflow:hidden cắt luôn phần tràn. Hai
     lỗi chồng nhau, z-index một mình không chữa nổi cái thứ hai. -->
<ol-modal [(isOpen)]="modalOpen" title="Đặt lịch ôn tập" size="sm">
  <ol-timepicker label="Giờ bắt đầu" [(value)]="modalTime" />
</ol-modal>

<!-- Đặt null để quay về hành vi cũ: panel nằm trong cây DOM của component.
     Cần khi CSS của nơi dùng nhắm vào panel qua cây DOM. -->
<ol-timepicker label="Giờ bắt đầu" [appendTo]="null" />`;

  readonly modalTs = `readonly modalOpen = signal(false);
readonly modalTime = signal('');`;

  readonly time24 = signal<string>('08:30');
  /** Số lần bấm Hủy trong bảng chọn giờ — ví dụ 1 hiển thị để thấy `cancelPicker`. */
  readonly cancelCount = signal(0);
  readonly time12 = signal<string>('02:45 PM');
  readonly timePreset = signal<string>('09:00');
  readonly timeStep5 = signal<string>('14:15');

  // Sizes
  readonly smTime = signal<string>('08:00');
  readonly mdTime = signal<string>('09:30');
  readonly lgTime = signal<string>('10:45');

  // Add-on models
  readonly timeAddonLeft = signal<string>('07:30');
  readonly timeAddonRight = signal<string>('11:00');
  readonly timeAddonText = signal<string>('15:45');

  // Time Range
  readonly rangeStart = signal<string>('08:00');
  readonly rangeEnd = signal<string>('11:30');

  // Advanced counter state
  readonly counterHour = signal<number>(3);
  readonly counterMinute = signal<number>(27);
  readonly counterPeriod = signal<'AM' | 'PM'>('AM');

  // Output formats demo
  readonly outputTimeStr = signal<string>('08:30');
  readonly outputTimeTimestamp = signal<number | null>(null);
  readonly outputTimeIso = signal<string | null>(null);
  readonly outputTimeObj = signal<any>(null);

  onTimeOutputChange(time: string): void {
    this.outputTimeStr.set(time);
  }
  onTimeTimestampChange(ts: number | null): void {
    this.outputTimeTimestamp.set(ts);
  }
  onTimeIsoChange(iso: string | null): void {
    this.outputTimeIso.set(iso);
  }
  onTimeObjectChange(obj: any): void {
    this.outputTimeObj.set(obj);
  }

  incrementHour(): void {
    this.counterHour.update((h) => (h >= 12 ? 1 : h + 1));
  }
  decrementHour(): void {
    this.counterHour.update((h) => (h <= 1 ? 12 : h - 1));
  }
  incrementMinute(): void {
    this.counterMinute.update((m) => (m >= 59 ? 0 : m + 1));
  }
  decrementMinute(): void {
    this.counterMinute.update((m) => (m <= 0 ? 59 : m - 1));
  }

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';

@Component({
  standalone: true,
  imports: [OlTimepicker],
  template: \`...\`
})
export class MyTimeComponent {
  readonly time = signal('08:30');
}`;

  readonly basicHtml = `<!-- Timepicker định dạng 24h & 12h AM/PM -->
<ol-timepicker
  label="Giờ bắt đầu thi (24h)"
  [(value)]="time24"
  (cancelPicker)="cancelCount.set(cancelCount() + 1)"
/>
<ol-timepicker label="Khung giờ tư vấn (12h)" format="12h" [(value)]="time12" />
<ol-timepicker label="Chọn mốc giờ nhanh" [showPresets]="true" [(value)]="timePreset" />`;

  readonly sizesHtml = `<!-- 3 Kích thước Timepicker -->
<ol-timepicker size="sm" label="Small (32px)" [(value)]="smTime" />
<ol-timepicker size="base" label="Medium (40px)" [(value)]="mdTime" />
<ol-timepicker size="lg" label="Large (48px)" [(value)]="lgTime" />`;

  readonly addonHtml = `<!-- Khối Add-on Icon & Chữ (Figma Type=Left add-on / Right add-on) -->
<ol-timepicker label="Giờ hẹn làm bài" addonType="left" [(value)]="timeAddonLeft" />
<ol-timepicker label="Giờ kết thúc ca thi" addonType="right" [(value)]="timeAddonRight" />
<ol-timepicker label="Múi giờ Việt Nam" addonType="left" addonText="GMT+7" [(value)]="timeAddonText" />`;

  readonly rangeHtml = `<!-- Khoảng Thời Gian (Time Range: Từ giờ - Đến giờ) -->
<div class="flex items-center gap-3">
  <ol-timepicker label="Bắt đầu lúc" [(value)]="rangeStart" />
  <span class="text-body-subtle font-medium mt-6">đến</span>
  <ol-timepicker label="Kết thúc lúc" [(value)]="rangeEnd" />
</div>`;

  readonly advancedHtml = `<!-- Bộ Chọn Giờ Nút Tăng Giảm & AM/PM (Figma Type=Advanced with buttons) -->
<div class="p-4 bg-neutral-primary border border-default rounded-md shadow-md max-w-sm">
  <div class="flex items-center justify-between gap-4">
    <!-- Hour Counter -->
    <div class="flex flex-col items-center">
      <button (click)="incrementHour()" class="p-1 rounded hover:bg-neutral-secondary">▲</button>
      <span class="text-xl font-bold font-mono">{{ counterHour() }}</span>
      <button (click)="decrementHour()" class="p-1 rounded hover:bg-neutral-secondary">▼</button>
    </div>
    <span class="text-xl font-bold">:</span>
    <!-- Minute Counter -->
    <div class="flex flex-col items-center">
      <button (click)="incrementMinute()" class="p-1 rounded hover:bg-neutral-secondary">▲</button>
      <span class="text-xl font-mono font-bold">{{ counterMinute() }}</span>
      <button (click)="decrementMinute()" class="p-1 rounded hover:bg-neutral-secondary">▼</button>
    </div>
    <!-- AM / PM Switch -->
    <div class="flex rounded-lg border border-default overflow-hidden">
      <button (click)="counterPeriod.set('AM')" [class.bg-brand]="counterPeriod() === 'AM'" [class.text-white]="counterPeriod() === 'AM'">AM</button>
      <button (click)="counterPeriod.set('PM')" [class.bg-brand]="counterPeriod() === 'PM'" [class.text-white]="counterPeriod() === 'PM'">PM</button>
    </div>
  </div>
</div>`;

  readonly statesHtml = `<!-- Trạng thái Validation & Read-only, Disabled -->
<ol-timepicker state="default" label="Mặc định" value="08:00" />
<ol-timepicker state="success" label="Hợp lệ" value="09:00" helperText="Khung giờ còn trống" />
<ol-timepicker state="error" label="Lỗi trùng giờ" value="" errorText="Khung giờ này đã có thí sinh đăng ký" />
<ol-timepicker [disabled]="true" label="Đã đóng ca thi" value="11:30" />
<ol-timepicker [readonly]="true" label="Chỉ xem" value="14:00" />`;

  readonly timepickerApiProperties: DocApiProperty[] = [
    {
      name: 'floatingLabel',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Nhãn nổi: label nằm TRONG khung, nổi lên khi focus, có giá trị, mở bảng chọn hoặc trình duyệt tự điền. Xem trang /floating-label.',
    },
    {
      name: 'floatingVariant',
      type: "'outlined' | 'filled' | 'standard'",
      default: "'outlined'",
      description:
        'Kiểu nhãn nổi theo Figma: outlined = Bordered (nhãn đè viền) · filled = With background · standard = Default (chỉ gạch chân).',
    },
    {
      name: 'labelPosition',
      type: "'top' | 'left'",
      default: "'top'",
      description:
        'Vị trí nhãn: top = trên ô · left = cùng hàng, bên trái (form dạng bảng). Nhãn nổi (floatingLabel) thắng.',
    },
    {
      name: 'labelWidth',
      type: 'input<string>',
      default: "''",
      description:
        'Độ rộng cột nhãn khi labelPosition="left" — độ dài CSS bất kỳ: 140px, 10rem, 30%. Bỏ trống = 8rem. Các ô cùng một số thì mép ô thẳng hàng.',
    },
    {
      name: 'value',
      type: 'model<string>',
      default: "''",
      description:
        'Giá trị chuỗi thời gian hiện tại ("HH:mm" hoặc "hh:mm A") hỗ trợ two-way binding & CVA.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn tiêu đề phía trên ô chọn giờ.',
    },
    {
      name: 'addonType',
      type: "'none' | 'left' | 'right'",
      default: "'none'",
      description: 'Khối nhãn hoặc biểu tượng gắn kèm bên trái hoặc bên phải ô nhập chuẩn Figma.',
    },
    {
      name: 'addonText',
      type: 'input<string>',
      default: "''",
      description: 'Văn bản hiển thị trong khối Add-on (ví dụ "GMT+7", "Giờ").',
    },
    {
      name: 'format',
      type: "'24h' | '12h'",
      default: "'24h'",
      description: 'Định dạng giờ: 24h (00:00 - 23:59) hoặc 12h (01:00 AM - 12:59 PM).',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description:
        'Kích cỡ ô nhập theo trục Size của Figma: sm (36px), base (40px), lg (48px), xl (52px).',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Trạng thái viền và màu xác thực của ô nhập liệu.',
    },
    {
      name: 'minuteStep',
      type: 'input<number>',
      default: '1',
      description: 'Bước nhảy phút trong cột cuộn (ví dụ: 5, 10, 15).',
    },
    {
      name: 'showPresets',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị danh sách các mốc giờ chọn nhanh ở đầu popover.',
    },
    {
      name: 'helperText',
      type: 'input<string>',
      default: "''",
      description: 'Đoạn văn bản hướng dẫn bên dưới ô nhập.',
    },
    {
      name: 'errorText',
      type: 'input<string>',
      default: "''",
      description: 'Thông báo lỗi màu đỏ khi state="error".',
    },
    {
      name: 'placeholder',
      type: 'input<string>',
      default: "'00:00'",
      description: 'Chữ mờ trong ô khi chưa chọn giờ.',
    },
    {
      name: 'disabled',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Vô hiệu hoá ô. Khai `model` chứ không phải `input` để Reactive Forms khoá được component qua `setDisabledState()`.',
    },
    {
      name: 'readonly',
      type: 'input<boolean>',
      default: 'false',
      description: 'Chỉ đọc — không mở được bảng chọn giờ, khác `disabled` ở chỗ vẫn nhận focus.',
    },
    {
      name: 'required',
      type: 'input<boolean>',
      default: 'false',
      description: 'Đánh dấu trường bắt buộc cho form và trình đọc màn hình.',
    },
    {
      name: 'showAsterisk',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiện dấu sao đỏ cạnh nhãn. Tách khỏi `required` để dùng được riêng.',
    },
    {
      name: 'id',
      type: 'input<string>',
      default: "''",
      description:
        'Id của ô nhập, để `<label for>` bên ngoài trỏ vào. Bỏ trống thì component tự sinh.',
    },
    {
      name: 'addonIcon',
      type: 'input<string>',
      default: "''",
      description: 'Tên icon cho khối phụ ghép cạnh ô, dùng cùng `addonType`.',
    },
    {
      name: 'appendTo',
      type: "input<'body' | null>",
      default: '"body"',
      description:
        "Đặt 'body' để đẩy bảng chọn giờ ra ngoài cây DOM của component. Cần khi component nằm trong modal / drawer / bảng có overflow:hidden — khung modal tạo stacking context nên z-index không thoát ra được, và overflow:hidden cắt luôn phần tràn. Cùng tên và ý nghĩa với appendTo của ng-select và PrimeNG.",
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "''",
      description:
        'Tên trợ năng khi KHÔNG có `label`. Có `label` thì combobox đã trỏ vào nhãn bằng `aria-labelledby`.',
    },
  ];

  readonly dataTypesSnippet = `<!-- Timepicker hỗ trợ lấy đầy đủ các loại dữ liệu đầu ra -->
<ol-timepicker
  label="Giờ bắt đầu làm bài"
  (timeChange)="onTimeChange($event)"
  (timestampChange)="onTimestampChange($event)"
  (isoChange)="onIsoChange($event)"
  (timeObjectChange)="onTimeObjectChange($event)"
/>`;

  readonly dataTypesTs = `import { Component, signal } from '@angular/core';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { lucide_chevron_down, lucide_info } from '@edmicro/olkit-icons/lucide';
import { mynaui_chevron_up } from '@edmicro/olkit-icons/mynaui';
import { mynaui_chevron-up } from '@edmicro/olkit-icons/mynaui';

@Component({
  standalone: true,
  imports: [OlTimepicker],
  template: \`...\`
})
export class MyTimeComponent {
  readonly timeStr = signal<string>('08:30');
  readonly timestamp = signal<number | null>(null);
  readonly isoString = signal<string | null>(null);
  readonly timeObj = signal<TimeObject | null>(null);
}`;

  readonly timepickerEvents: DocApiEvent[] = [
    {
      name: 'timeChange',
      type: 'string',
      description: 'Sự kiện phát ra chuỗi thời gian định dạng (ví dụ "08:30" hoặc "02:45 PM").',
    },
    {
      name: 'timestampChange',
      type: 'number | null',
      description:
        'Sự kiện phát ra Unix Epoch timestamp (milliseconds) kết hợp ngày hiện tại với giờ/phút đã chọn.',
    },
    {
      name: 'isoChange',
      type: 'string | null',
      description:
        'Sự kiện phát ra chuỗi chuẩn ISO 8601 đầy đủ ngày giờ (ví dụ "2026-09-10T08:30:00.000Z").',
    },
    {
      name: 'timeObjectChange',
      type: 'TimeObject | null',
      description: 'Sự kiện phát ra đối tượng chi tiết: { hour, minute, period, formatted }.',
    },
    {
      name: 'cancelPicker',
      type: 'void',
      description: 'Phát ra khi người dùng bấm Huỷ trong bảng chọn giờ.',
    },
  ];
}
