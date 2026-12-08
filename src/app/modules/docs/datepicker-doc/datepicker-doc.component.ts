import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import {
  OlDatepicker,
  OlDateRangePicker,
  type DateRange,
  type DatepickerPreset,
  formatDate,
} from '@edmicro/olkit/datepicker';
import { OlInput } from '@edmicro/olkit/input';
import { type FieldSize } from '@edmicro/olkit/forms-shared';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-datepicker-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    OlDatepicker,
    OlDateRangePicker,
    OlIcon,
    DocExampleComponent,
    DocPlaygroundComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocWhenToUseComponent,
    OlInput,
    OlSelect,
    OlTimepicker,
  ],
  templateUrl: './datepicker-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class DatepickerDocComponent {
  readonly floatingDatepickerHtml = `<ol-datepicker label="Ngày thi" [floatingLabel]="true" />
<ol-datepicker label="Ngày thi" [floatingLabel]="true" floatingVariant="filled" state="error" />
<ol-datepicker label="Ngày thi" [floatingLabel]="true" floatingVariant="standard" state="success" />
<ol-date-range-picker label="Thời gian" variant="joined" [floatingLabel]="true" />
<ol-date-range-picker fromLabel="Từ ngày" toLabel="Đến ngày" [floatingLabel]="true" floatingVariant="filled" />`;

  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'size',
      label: 'Cỡ',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
    },
    { name: 'label', label: 'Nhãn', type: 'text', value: 'Ngày sinh', default: '' },
    {
      name: 'placeholder',
      label: 'Gợi ý trống',
      type: 'text',
      value: 'Chọn ngày',
      default: 'Chọn ngày',
    },
    {
      name: 'format',
      label: 'Định dạng',
      type: 'select',
      options: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
      value: 'DD/MM/YYYY',
      default: 'DD/MM/YYYY',
    },
    { name: 'helperText', label: 'Chữ gợi ý', type: 'text', value: '', default: '' },
    { name: 'required', label: 'Bắt buộc', type: 'boolean', value: false, default: false },
    { name: 'clearable', label: 'Cho xoá', type: 'boolean', value: true, default: true },
    {
      name: 'showFooter',
      label: 'Hiện chân lịch',
      type: 'boolean',
      value: true,
      default: true,
      hint: 'Hàng nút Hôm nay / Xoá dưới đáy bảng lịch.',
    },
    {
      name: 'inline',
      label: 'Lịch mở sẵn',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Vẽ thẳng bảng lịch thay vì ô nhập bung popup.',
    },
    {
      name: 'yearAllowed',
      label: 'Chỉ cho chọn năm',
      type: 'number',
      value: 0,
      default: 0,
      min: 0,
      max: 2100,
      hint: 'VD 2026: chỉ chọn được ngày trong năm đó. 0 = không giới hạn (null).',
    },
    { name: 'disabled', label: 'Vô hiệu', type: 'boolean', value: false, default: false },
    {
      name: 'appendTo',
      type: 'select',
      options: ['body', ''],
      value: 'body',
      default: 'body',
      hint: "Mặc định 'body' — lớp nổi treo ra ngoài nên không bị khung cắt. Để rỗng để giữ trong cây DOM của component.",
    },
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
    {
      name: 'state',
      type: 'select',
      options: ['default', 'error', 'success'],
      value: 'default',
      default: 'default',
    },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: khởi tạo rỗng thì lượt render
   * đầu tiên mọi input nhận `undefined`.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  // Live states for demos
  readonly singleDate = signal<Date | null>(new Date());
  readonly rangeDate = signal<DateRange | null>([new Date(2025, 5, 10), new Date(2025, 5, 20)]);
  readonly constrainedDate = signal<Date | null>(null);
  readonly inlineDate = signal<Date | null>(new Date());

  // Range limiting test
  readonly rangeLimitedDate = signal<DateRange | null>(null);
  readonly rangeDaysLimit = signal<number>(30);
  readonly rangeInclusive = signal<boolean>(false);

  // Year allowed test
  readonly yearAllowedDate = signal<DateRange | null>(null);
  readonly allowedYear = signal<number>(2026);

  // Month limit test
  readonly monthLimitedDate = signal<DateRange | null>(null);
  readonly rangeMonthsLimit = signal<number>(3);
  readonly rangeMonthsInclusive = signal<boolean>(true);

  // Data output demo signals
  readonly outputDateObj = signal<Date | null>(new Date());
  readonly outputTimestamp = signal<number | null>(new Date().getTime());
  readonly outputIso = signal<string | null>(new Date().toISOString());
  readonly outputFormatted = signal<string>(formatDate(new Date(), 'DD/MM/YYYY'));

  // ── (rangeChange) của ol-date-range-picker ───────────────────────
  readonly lastRangeText = signal<string>('(chưa có)');

  /**
   * Ở biến thể không nhúng, chỉ bắn khi bấm **Xác nhận** (`onPopupApply`).
   * Chọn ngày hay bấm preset đều chưa bắn. `[inline]="true"` thì bắn ngay khi
   * đủ hai đầu.
   *
   * `DateRange` là TUPLE `[Date | null, Date | null]`, không phải object có
   * `start`/`end`. Đoán nhầm hình dạng là lỗi TS ngay, nhưng nếu docs viết sai
   * trong CHUỖI mã mẫu thì không ai bắt được — nên ghi rõ ở đây.
   */
  onRangeChange(range: DateRange | null): void {
    const [start, end] = range ?? [null, null];
    if (!start || !end) {
      this.lastRangeText.set('(chưa đủ hai đầu)');
      return;
    }
    const f = (d: Date) => formatDate(d, 'DD/MM/YYYY');
    this.lastRangeText.set(`${f(start)} → ${f(end)}`);
  }

  /**
   * ĐÃ BỎ — demo nay bắt thẳng bốn output của component.
   *
   * Hàm này từng nghe `(dateChange)` rồi tự tính timestamp/ISO/chuỗi định
   * dạng. Giữ nó là dạy người đọc làm việc mà component đã làm sẵn, và mâu
   * thuẫn với chính mã mẫu ngay dưới (mã mẫu bắt đủ bốn).
   */

  readonly dataTypesSnippet = `<!-- Datepicker hỗ trợ lấy đầy đủ các loại dữ liệu đầu ra -->
<ol-datepicker
  label="Chọn ngày khảo sát"
  (dateChange)="onDateChange($event)"
  (timestampChange)="onTimestampChange($event)"
  (isoChange)="onIsoChange($event)"
  (formattedChange)="onFormattedChange($event)"
/>`;

  readonly dataTypesTs = `import { Component, signal } from '@angular/core';
import { OlDatepicker } from '@edmicro/olkit/datepicker';

@Component({
  standalone: true,
  imports: [OlDatepicker],
  template: \`...\`
})
export class MyDateComponent {
  readonly dateObj = signal<Date | null>(null);
  readonly timestamp = signal<number | null>(null);
  readonly isoString = signal<string | null>(null);
  readonly formatted = signal<string>('');
}`;

  // Reactive Form Control demo
  readonly reactiveControl = new FormControl<Date | null>(new Date());

  // Date constraints
  readonly minDate = new Date(new Date().getFullYear(), new Date().getMonth(), 5);
  readonly maxDate = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 25);
  readonly weekendDays = [0, 6]; // Sun, Sat

  // Quick presets for DateRangePicker
  readonly customPresets: DatepickerPreset[] = [
    {
      label: 'Hôm nay',
      range: () => {
        const today = new Date();
        return [today, today];
      },
    },
    {
      label: '7 ngày qua',
      range: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 6);
        return [start, end];
      },
    },
    {
      label: '30 ngày qua',
      range: () => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 29);
        return [start, end];
      },
    },
    {
      label: 'Tháng này',
      range: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return [start, end];
      },
    },
  ];

  formatSingle(d: Date | null): string {
    return d ? formatDate(d, 'DD/MM/YYYY') : '(Chưa chọn)';
  }

  formatRange(r: DateRange | null): string {
    if (!r || (!r[0] && !r[1])) return '(Chưa chọn)';
    const start = r[0] ? formatDate(r[0], 'DD/MM/YYYY') : '...';
    const end = r[1] ? formatDate(r[1], 'DD/MM/YYYY') : '...';
    return `${start} - ${end}`;
  }

  calculateActualDays(range: DateRange): number {
    if (!range[0] || !range[1]) return 0;
    const diffTime = Math.abs(range[1].getTime() - range[0].getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  // Snippets
  // ── Khối 8: so kích thước với các ô nhập khác ──────────────────────

  /**
   * Bốn cỡ của họ form, kèm chiều cao chuẩn.
   *
   * Số lấy từ `FIELD_HEIGHT` trong `projects/olkit/src/lib/forms/shared/
   * field-tokens.ts` — `h-9 / h-10 / h-12 / h-13` tức 36 / 40 / 48 / 52px.
   * Ghi thẳng số vào đây để người đọc docs so được bằng mắt mà không phải mở
   * mã thư viện; nếu thang đổi thì spec `forms-token-consistency` sẽ đỏ.
   */
  readonly fieldSizes: ReadonlyArray<{ value: FieldSize; label: string; height: number }> = [
    { value: 'sm', label: 'Small (sm)', height: 36 },
    { value: 'base', label: 'Base (mặc định)', height: 40 },
    { value: 'lg', label: 'Large (lg)', height: 48 },
    { value: 'xl', label: 'Extra large (xl)', height: 52 },
  ];

  /** Ba lựa chọn mẫu cho `ol-select` trong khối so kích thước. */
  readonly sizeDemoOptions: SelectOption[] = [
    { value: 'toan', label: 'Toán' },
    { value: 'ly', label: 'Vật lí' },
    { value: 'hoa', label: 'Hoá học' },
  ];

  readonly sizeMatrixHtml = `<!-- Bốn ô cùng cỡ phải cao BẰNG NHAU -->
<div class="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">
  <ol-input label="Ô nhập" placeholder="Nhập nội dung" size="lg" />
  <ol-select label="Ô chọn" placeholder="Chọn một mục" [options]="options" size="lg" />
  <ol-timepicker label="Giờ" size="lg" />
  <ol-datepicker label="Ngày" placeholder="Chọn ngày" size="lg" />
</div>`;

  readonly sizeMatrixTs = `import { Component } from '@angular/core';
import { OlDatepicker } from '@edmicro/olkit/datepicker'
import { OlInput } from '@edmicro/olkit/input'
import { OlSelect } from '@edmicro/olkit/select'
import { OlTimepicker } from '@edmicro/olkit/timepicker';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlDatepicker, OlInput, OlSelect, OlTimepicker],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly options: SelectOption[] = [
    { value: 'toan', label: 'Toán' },
    { value: 'ly', label: 'Vật lí' },
  ];
}`;

  readonly basicSnippet = `<!-- 1. Single Datepicker cơ bản -->
<ol-datepicker [(value)]="singleDate" placeholder="Chọn ngày" />

<!-- Có Label, Helper text và Required -->
<ol-datepicker
  [(value)]="singleDate"
  label="Ngày sinh"
  helperText="Định dạng DD/MM/YYYY"
  [required]="true"
/>`;

  readonly rangeSnippet = `<!-- 2. Date Range Picker (Figma Dual Inputs & Dual Month View) -->
<ol-date-range-picker
  [(value)]="rangeDate"
  variant="dual-inputs"
  [dualMonth]="true"
  [showInfoIcon]="true"
  fromLabel="From"
  toLabel="To"
  [required]="true"
  [presets]="customPresets"
/>

<!-- Hoặc dạng Joined Input nối tiếp -->
<ol-date-range-picker
  [(value)]="rangeDate"
  variant="joined"
  label="Khoảng thời gian chiến dịch"
  [dualMonth]="true"
/>`;

  readonly constraintsSnippet = `<!-- 3. Giới hạn Min/Max & Khóa ngày cuối tuần -->
<ol-datepicker
  [(value)]="constrainedDate"
  label="Ngày làm việc"
  [minDate]="minDate"
  [maxDate]="maxDate"
  [daysDisabled]="[0, 6]"
  helperText="Chỉ chọn ngày từ ngày 5 tháng này đến 25 tháng sau, trừ T7 & CN"
/>`;

  readonly inlineSingleSnippet = `<!-- 4. Lịch nhúng ngày đơn (Single Inline Calendar) -->
<ol-datepicker [inline]="true" [(value)]="inlineDate" />`;

  readonly inlineRangeSnippet = `<!-- 5. Lịch nhúng dải ngày (Range Inline Calendar with Presets) -->
<ol-date-range-picker
  [inline]="true"
  [(value)]="rangeDate"
  [presets]="customPresets"
/>`;

  readonly rangeLimitedSnippet = `<!-- Date Range Picker với giới hạn số ngày -->
<ol-date-range-picker
  [(value)]="rangeLimitedDate"
  variant="dual-inputs"
  [rangeDays]="rangeDaysLimit()"
  fromLabel="Ngày bắt đầu"
  toLabel="Ngày kết thúc"
  helperText="Chọn ngày bắt đầu, kết thúc tự động tính theo số ngày"
/>

<!-- Điều chỉnh số ngày -->
<ol-input
  type="number"
  label="Số ngày"
  [value]="rangeDaysLimit().toString()"
  (valueChange)="rangeDaysLimit.set(+$event)"
/>`;

  readonly rangeLimitedTs = `import { Component, signal } from '@angular/core';
import { OlInput } from '@edmicro/olkit/input';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlDateRangePicker, OlInput],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly rangeLimitedDate = signal<DateRange | null>(null);
  readonly rangeDaysLimit = signal<number>(30);
}`;

  readonly yearAllowedSnippet = `<!-- Date Range Picker chỉ cho chọn trong một năm cụ thể -->
<ol-date-range-picker
  [(value)]="yearAllowedDate"
  variant="dual-inputs"
  [yearAllowed]="allowedYear()"
  [dualMonth]="true"
  fromLabel="Ngày bắt đầu"
  toLabel="Ngày kết thúc"
  helperText="Chỉ có thể chọn ngày trong năm được chỉ định"
/>

<!-- Điều chỉnh năm -->
<ol-input
  type="number"
  label="Năm cho phép"
  [value]="allowedYear().toString()"
  (valueChange)="allowedYear.set(+$event)"
/>`;

  readonly yearAllowedTs = `import { Component, signal } from '@angular/core';
import { OlDateRangePicker, OlInput, DateRange } from '@edmicro/olkit';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlDateRangePicker, OlInput],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly yearAllowedDate = signal<DateRange | null>(null);
  readonly allowedYear = signal<number>(2026);
}`;

  readonly reactiveSnippet = `<!-- 6. Tích hợp Reactive Forms -->
<ol-datepicker [formControl]="reactiveControl" label="Chọn ngày đăng ký" />`;

  readonly basicTs = `import { Component, signal } from '@angular/core';
import { OlDatepicker } from '@edmicro/olkit/datepicker';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlDatepicker],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly singleDate = signal<Date | null>(new Date());
}`;

  readonly rangeTs = `import { Component, signal } from '@angular/core';
import { OlDateRangePicker, DatepickerPreset, DateRange } from '@edmicro/olkit';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlDateRangePicker],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly rangeDate = signal<DateRange | null>([
    new Date(2025, 5, 10),
    new Date(2025, 5, 20),
  ]);

  readonly customPresets: DatepickerPreset[] = [
    { label: 'Hôm nay', range: () => [new Date(), new Date()] },
    {
      label: '7 ngày qua',
      range: () => {
        const start = new Date();
        start.setDate(start.getDate() - 6);
        return [start, new Date()];
      },
    },
    {
      label: '30 ngày qua',
      range: () => {
        const start = new Date();
        start.setDate(start.getDate() - 29);
        return [start, new Date()];
      },
    },
    {
      label: 'Tháng này',
      range: () => {
        const now = new Date();
        return [
          new Date(now.getFullYear(), now.getMonth(), 1),
          new Date(now.getFullYear(), now.getMonth() + 1, 0),
        ];
      },
    },
  ];
}`;

  readonly constraintsTs = `import { Component, signal } from '@angular/core';
import { OlDatepicker } from '@edmicro/olkit/datepicker';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlDatepicker],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly constrainedDate = signal<Date | null>(null);

  readonly minDate = new Date(new Date().getFullYear(), new Date().getMonth(), 5);
  readonly maxDate = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 25);
  readonly weekendDays = [0, 6]; // 0: CN, 6: T7
}`;

  readonly inlineSingleTs = `import { Component, signal } from '@angular/core';
import { OlDatepicker } from '@edmicro/olkit/datepicker';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlDatepicker],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly inlineDate = signal<Date | null>(new Date());
}`;

  readonly inlineRangeTs = `import { Component, signal } from '@angular/core';
import { OlDateRangePicker, DateRange } from '@edmicro/olkit';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlDateRangePicker],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly rangeDate = signal<DateRange | null>([new Date(), new Date()]);
}`;

  readonly reactiveTs = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [ReactiveFormsModule, OlDatepicker],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly reactiveControl = new FormControl<Date | null>(new Date());
}`;

  // API docs
  readonly datepickerProps: DocApiProperty[] = [
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description:
        'Trạng thái hiển thị — viền, nền và vòng focus theo lỗi / thành công, cùng thang với mọi ô nhập.',
    },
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
      type: 'Date | null',
      default: 'null',
      description: 'Model ngày được chọn (hỗ trợ two-way binding [(value)] hoặc ngModel).',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Chọn ngày'",
      description: 'Văn bản gợi ý trong ô input.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Nhãn tiêu đề hiển thị phía trên input.',
    },
    {
      name: 'helperText',
      type: 'string',
      default: "''",
      description: 'Đoạn văn bản hướng dẫn/chú thích bên dưới.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Hiển thị dấu hoa thị màu đỏ bắt buộc.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hóa toàn bộ input và popup.',
    },
    {
      name: 'format',
      type: 'string',
      default: "'DD/MM/YYYY'",
      description: 'Định dạng hiển thị chuỗi ngày tháng.',
    },
    {
      name: 'minDate',
      type: 'Date | null',
      default: 'null',
      description: 'Ngày nhỏ nhất có thể chọn.',
    },
    {
      name: 'maxDate',
      type: 'Date | null',
      default: 'null',
      description: 'Ngày lớn nhất có thể chọn.',
    },
    {
      name: 'daysDisabled',
      type: 'number[]',
      default: '[]',
      description: 'Danh sách các thứ trong tuần bị vô hiệu hóa (0: CN, 1: T2, ..., 6: T7).',
    },
    {
      name: 'datesDisabled',
      type: 'Date[]',
      default: '[]',
      description: 'Danh sách các ngày cụ thể bị vô hiệu hóa.',
    },
    {
      name: 'datesEnabled',
      type: 'Date[]',
      default: '[]',
      description: 'Danh sách các ngày cụ thể được phép chọn.',
    },
    {
      name: 'inline',
      type: 'boolean',
      default: 'false',
      description: 'Hiển thị lịch nhúng tĩnh không kèm ô input và popup dropdown.',
    },
    {
      name: 'showFooter',
      type: 'boolean',
      default: 'true',
      description: 'Hiển thị thanh tác vụ chứa nút Clear và Today.',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description:
        'Kích thước ô nhập: 36 / 40 / 48 / 52px, bo góc 12px ở mọi cỡ — khớp thang của ol-input để đặt cạnh nhau không so le.',
    },
    {
      name: 'clearable',
      type: 'boolean',
      default: 'true',
      description: 'Cho phép nút xóa nhanh bên trong input.',
    },
    {
      name: 'id',
      type: 'string',
      default: "''",
      description: 'Id của ô nhập. Bỏ trống thì component tự sinh id tăng dần để gắn nhãn.',
    },
    {
      name: 'appendTo',
      type: "input<'body' | null>",
      default: '"body"',
      description:
        "Đặt 'body' để đẩy khung lịch ra ngoài cây DOM của component. Cần khi component nằm trong modal / drawer / bảng có overflow:hidden — khung modal tạo stacking context nên z-index không thoát ra được, và overflow:hidden cắt luôn phần tràn. Cùng tên và ý nghĩa với appendTo của ng-select và PrimeNG.",
    },
    {
      name: 'yearAllowed',
      type: 'input<number | null>',
      default: 'null',
      description:
        'Chỉ cho chọn ngày trong một năm (VD 2026): ghép với minDate/maxDate, lấy khoảng hẹp hơn. null = không giới hạn.',
    },
  ];

  readonly datepickerEvents: DocApiEvent[] = [
    {
      name: 'dateChange',
      type: 'Date | null',
      description: 'Sự kiện phát ra khi chọn hoặc xóa ngày (Date object).',
    },
    {
      name: 'timestampChange',
      type: 'number | null',
      description: 'Sự kiện phát ra giá trị Unix Epoch timestamp (milliseconds).',
    },
    {
      name: 'isoChange',
      type: 'string | null',
      description: 'Sự kiện phát ra chuỗi chuẩn ISO 8601 (ví dụ "2026-09-10T00:00:00.000Z").',
    },
    {
      name: 'formattedChange',
      type: 'string',
      description:
        'Sự kiện phát ra chuỗi ngày đã format theo tham số format() (ví dụ "10/09/2026").',
    },
  ];

  readonly rangeProps: DocApiProperty[] = [
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description:
        'Trạng thái hiển thị — viền, nền và vòng focus theo lỗi / thành công, cùng thang với mọi ô nhập.',
    },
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
      type: '[Date | null, Date | null] | null',
      default: 'null',
      description: 'Model dải ngày được chọn (Start & End).',
    },
    {
      name: 'startPlaceholder',
      type: 'string',
      default: "'Ngày bắt đầu'",
      description: 'Placeholder cho ô ngày bắt đầu.',
    },
    {
      name: 'endPlaceholder',
      type: 'string',
      default: "'Ngày kết thúc'",
      description: 'Placeholder cho ô ngày kết thúc.',
    },
    {
      name: 'fromLabel',
      type: 'string',
      default: "'Từ'",
      description: 'Nhãn nhỏ phía trước ô ngày bắt đầu (biến thể single-input).',
    },
    {
      name: 'toLabel',
      type: 'string',
      default: "'Đến'",
      description: 'Nhãn nhỏ ngăn giữa hai ô ngày (biến thể single-input).',
    },
    {
      name: 'presets',
      type: 'DatepickerPreset[]',
      default: '[]',
      description: 'Danh sách các phím tắt chọn nhanh (Hôm nay, 7 ngày qua, v.v.).',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Nhãn tiêu đề phía trên nhóm input.',
    },
    {
      name: 'minDate / maxDate',
      type: 'Date | null',
      default: 'null',
      description: 'Giới hạn khoảng ngày khả dụng.',
    },
    {
      name: 'variant',
      type: "'dual-inputs' | 'joined'",
      default: "'dual-inputs'",
      description:
        "Bố cục ô nhập: 'dual-inputs' là hai ô rời, 'joined' là một ô gộp có nhãn Từ/Đến bên trong.",
    },
    {
      name: 'dualMonth',
      type: 'boolean',
      default: 'true',
      description: 'Hiện hai tháng cạnh nhau trong bảng lịch, giúp chọn dải ngày vắt qua tháng.',
    },
    {
      name: 'showInfoIcon',
      type: 'boolean',
      default: 'false',
      description: 'Hiện icon chú thích cạnh nhãn để gắn gợi ý thêm cho người dùng.',
    },
    {
      name: 'appendTo',
      type: "input<'body' | null>",
      default: '"body"',
      description:
        "Đặt 'body' để đẩy khung lịch ra ngoài cây DOM của component. Cần khi component nằm trong modal / drawer / bảng có overflow:hidden — khung modal tạo stacking context nên z-index không thoát ra được, và overflow:hidden cắt luôn phần tràn. Cùng tên và ý nghĩa với appendTo của ng-select và PrimeNG.",
    },
    {
      name: 'rangeDays',
      type: 'input<number | null>',
      default: 'null',
      description:
        'Giới hạn độ dài khoảng theo số ngày, tính từ ngày bắt đầu đã chọn. Khai cùng rangeMonths thì lấy mốc gần hơn.',
    },
    {
      name: 'rangeMonths',
      type: 'input<number | null>',
      default: 'null',
      description:
        'Giới hạn độ dài khoảng theo số tháng (15/01 + 1 tháng = 15/02; ngày 31 rơi vào tháng ngắn thì kẹp về ngày cuối tháng).',
    },
    {
      name: 'rangeInclusive',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Tính cả ngày bắt đầu vào giới hạn: rangeDays=7 thì chọn tối đa 7 ngày (15→21) thay vì 15→22; rangeMonths=1 thì 15/07→14/08.',
    },
    {
      name: 'yearAllowed',
      type: 'input<number | null>',
      default: 'null',
      description:
        'Chỉ cho chọn ngày trong một năm (VD 2026): ghép với minDate/maxDate, lấy khoảng hẹp hơn. null = không giới hạn.',
    },
  ];

  readonly rangeEvents: DocApiEvent[] = [
    {
      name: 'rangeChange',
      type: '[Date | null, Date | null] | null',
      description: 'Sự kiện phát ra khi hoàn tất chọn dải ngày.',
    },
  ];
}
