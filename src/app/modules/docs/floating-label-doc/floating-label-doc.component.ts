import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OlDatepicker, OlDateRangePicker } from '@edmicro/olkit/datepicker';
import { OlAutocomplete } from '@edmicro/olkit/forms-autocomplete';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect, SelectOption } from '@edmicro/olkit/select';
import { SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlTagInput } from '@edmicro/olkit/forms-tag-input';
import { OlTextarea } from '@edmicro/olkit/forms-textarea';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { FloatingMatrixComponent } from './floating-matrix.component';

/**
 * Trang TỔNG của nhãn nổi. Nhãn nổi không còn là component riêng
 * (`ol-floating-label` đã gỡ 2026-09-28): nó là chế độ `[floatingLabel]` của
 * tám ô nhập, dùng chung `OlFieldFrame`. Mỗi trang của từng ô có mẫu riêng;
 * trang này gom lại và có ma trận soát đủ họ × kiểu × cỡ × trạng thái.
 */
@Component({
  selector: 'app-floating-label-doc',
  standalone: true,
  imports: [
    OlInput,
    OlTextarea,
    OlTagInput,
    OlSelect,
    OlAutocomplete,
    OlDatepicker,
    OlDateRangePicker,
    OlTimepicker,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    FloatingMatrixComponent,
  ],
  templateUrl: './floating-label-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatingLabelDocComponent {
  /** Playground dựng trên `ol-input` — cùng API `floatingLabel` / `floatingVariant` với 7 ô kia. */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Email', default: '' },
    { name: 'placeholder', type: 'text', value: 'ten@truong.edu.vn', default: '' },
    { name: 'floatingLabel', type: 'boolean', value: true, default: false },
    {
      name: 'floatingVariant',
      type: 'select',
      options: ['outlined', 'filled', 'standard'],
      value: 'outlined',
      default: 'outlined',
    },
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
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'required', type: 'boolean', value: false, default: false },
  ];
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  readonly classOptions: SelectOption[] = [
    { value: '10a1', label: 'Lớp 10A1' },
    { value: '10a2', label: 'Lớp 10A2' },
    { value: '11a1', label: 'Lớp 11A1' },
  ];
  readonly email = signal('');
  readonly note = signal('');
  readonly klass = signal<unknown>(null);
  readonly student = signal<unknown>(null);
  readonly examDay = signal<Date | null>(null);
  readonly start = signal('');
  readonly subjects = signal<string[]>([]);

  readonly variantsHtml = `<!-- Bordered (mặc định): nhãn nổi nằm đè lên viền trên -->
<ol-input label="Email" [floatingLabel]="true" />

<!-- With background: nền xám + gạch chân, nhãn nổi thành hàng phía trên -->
<ol-input label="Email" [floatingLabel]="true" floatingVariant="filled" />

<!-- Default: chỉ gạch chân -->
<ol-input label="Email" [floatingLabel]="true" floatingVariant="standard" />`;

  readonly familiesHtml = `<ol-input label="Email" [floatingLabel]="true" [(value)]="email" />
<ol-textarea label="Nhận xét" [floatingLabel]="true" [(value)]="note" />
<ol-select label="Lớp" [options]="classOptions" [floatingLabel]="true" [(value)]="klass" />
<ol-autocomplete label="Học sinh" [options]="classOptions" [floatingLabel]="true" [(value)]="student" />
<ol-datepicker label="Ngày thi" [floatingLabel]="true" [(value)]="examDay" />
<ol-date-range-picker label="Thời gian" variant="joined" [floatingLabel]="true" />
<ol-timepicker label="Giờ bắt đầu" [floatingLabel]="true" [(value)]="start" />
<ol-tag-input label="Môn học" [floatingLabel]="true" [(tags)]="subjects" />`;

  readonly statesHtml = `<ol-input label="Email" value="sai@" state="error" helperText="Email chưa đúng định dạng" [floatingLabel]="true" />
<ol-input label="Email" value="hocsinh@onluyen.vn" state="success" [floatingLabel]="true" />
<ol-input label="Email" value="hocsinh@onluyen.vn" [disabled]="true" [floatingLabel]="true" />
<ol-input label="Họ tên" [required]="true" [floatingLabel]="true" />`;

  readonly surfaceHtml = `<!-- Nhãn nổi Bordered cắt viền bằng một mảng nền. Đặt ô trên nền KHÁC trắng
     thì báo màu nền đó qua biến CSS --ol-field-surface, không thì lộ mảng trắng. -->
<div class="bg-brand-softer p-6 [--ol-field-surface:var(--color-brand-softer)]">
  <ol-input label="Mã lớp" value="10A1" [floatingLabel]="true" />
</div>`;

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { OlInput } from '@edmicro/olkit/input';

@Component({
  standalone: true,
  imports: [OlInput],
  templateUrl: './form.html',
})
export class FormComponent {
  readonly email = signal('');
}`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'floatingLabel',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Bật nhãn nổi: `label` nằm TRONG khung, nổi lên khi focus, có giá trị, mở bảng chọn hoặc trình duyệt tự điền. Có ở ol-input, ol-textarea, ol-select, ol-autocomplete, ol-datepicker, ol-date-range-picker, ol-timepicker, ol-tag-input.',
    },
    {
      name: 'floatingVariant',
      type: "'outlined' | 'filled' | 'standard'",
      default: "'outlined'",
      description:
        'Kiểu nhãn nổi theo Figma: outlined = Bordered (nhãn đè viền) · filled = With background (nền + gạch chân, nhãn thành hàng phía trên) · standard = Default (chỉ gạch chân).',
    },
    {
      name: '--ol-field-surface',
      type: 'biến CSS',
      default: 'var(--color-neutral-primary)',
      description:
        'Màu nền phía sau ô — nhãn nổi Bordered dùng nó để cắt viền. Đặt khi ô nằm trên nền không phải trắng.',
    },
  ];
}
