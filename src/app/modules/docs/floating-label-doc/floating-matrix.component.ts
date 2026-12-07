import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { OlDatepicker, OlDateRangePicker } from '@edmicro/olkit/datepicker';
import { OlAutocomplete } from '@edmicro/olkit/forms-autocomplete';
import { OlInput } from '@edmicro/olkit/input';
import { OlSegmented, SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlSelect, SelectOption } from '@edmicro/olkit/select';
import { OlTagInput } from '@edmicro/olkit/forms-tag-input';
import { OlTextarea } from '@edmicro/olkit/forms-textarea';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_user_linear } from '@edmicro/olkit-icons/solar';

type Variant = 'outlined' | 'filled' | 'standard';
type Size = 'sm' | 'base' | 'lg' | 'xl';
type Family =
  | 'input'
  | 'textarea'
  | 'tag-input'
  | 'select'
  | 'select-multi'
  | 'autocomplete'
  | 'autocomplete-multi'
  | 'datepicker'
  | 'range-joined'
  | 'range-dual'
  | 'timepicker'
  | 'time-addon';

interface MatrixState {
  key: string;
  label: string;
  filled: boolean;
  icon?: boolean;
  state?: 'default' | 'error' | 'success';
  disabled?: boolean;
}

/**
 * MA TRẬN SOÁT nhãn nổi — bày đủ họ × kiểu × cỡ × trạng thái cạnh nhau để
 * soi bằng mắt và để e2e duyệt hàng loạt: mỗi ô có
 * `data-testid="{họ}-{kiểu}-{cỡ}-{trạng thái}"`.
 *
 * Trạng thái "đang focus" không dựng sẵn được (một trang chỉ focus một ô) —
 * bấm/Tab vào ô bất kỳ để xem; e2e focus từng ô để đo.
 */
@Component({
  selector: 'app-floating-matrix',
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
    OlIcon,
    OlSegmented,
  ],
  templateUrl: './floating-matrix.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_user_linear })],
})
export class FloatingMatrixComponent {
  readonly families: SegmentedOption[] = [
    { value: 'input', label: 'Input' },
    { value: 'textarea', label: 'Textarea' },
    { value: 'tag-input', label: 'Tag input' },
    { value: 'select', label: 'Select' },
    { value: 'select-multi', label: 'Select nhiều' },
    { value: 'autocomplete', label: 'Autocomplete' },
    { value: 'autocomplete-multi', label: 'Autocomplete nhiều' },
    { value: 'datepicker', label: 'Datepicker' },
    { value: 'range-joined', label: 'Khoảng ngày (joined)' },
    { value: 'range-dual', label: 'Khoảng ngày (2 ô)' },
    { value: 'timepicker', label: 'Timepicker' },
    { value: 'time-addon', label: 'Timepicker + addon' },
  ];
  readonly variantOptions: SegmentedOption[] = [
    { value: 'all', label: 'Cả 3 kiểu' },
    { value: 'outlined', label: 'Bordered' },
    { value: 'filled', label: 'With background' },
    { value: 'standard', label: 'Default' },
  ];
  readonly sizeOptions: SegmentedOption[] = [
    { value: 'all', label: 'Cả 4 cỡ' },
    { value: 'sm', label: 'sm' },
    { value: 'base', label: 'base' },
    { value: 'lg', label: 'lg' },
    { value: 'xl', label: 'xl' },
  ];

  readonly family = signal<string | number | null>('input');
  readonly variantFilter = signal<string | number | null>('all');
  readonly sizeFilter = signal<string | number | null>('all');

  readonly fam = computed(() => this.family() as Family);
  readonly variants = computed<Variant[]>(() => {
    const v = this.variantFilter();
    return v === 'all' ? ['outlined', 'filled', 'standard'] : [v as Variant];
  });
  /** Khoảng ngày có hai ngày trong một ô — cần ô rộng, không thì ngày bị cắt. */
  readonly wide = computed(() => this.fam() === 'range-dual' || this.fam() === 'range-joined');
  /** Textarea không có cỡ — chỉ một hàng. */
  readonly sizes = computed<Size[]>(() => {
    if (this.fam() === 'textarea') return ['base'];
    const s = this.sizeFilter();
    return s === 'all' ? ['sm', 'base', 'lg', 'xl'] : [s as Size];
  });

  private readonly baseStates: MatrixState[] = [
    { key: 'empty', label: 'Trống', filled: false },
    { key: 'value', label: 'Có giá trị', filled: true },
    { key: 'error', label: 'Lỗi', filled: true, state: 'error' },
    { key: 'success', label: 'Thành công', filled: true, state: 'success' },
    { key: 'disabled', label: 'Khoá', filled: true, disabled: true },
  ];
  /** Chỉ `ol-input` có icon đầu tuỳ chọn; các họ khác icon đã dựng sẵn. */
  readonly states = computed<MatrixState[]>(() => {
    const s = this.baseStates;
    if (this.fam() === 'input') {
      return [
        s[0],
        s[1],
        { key: 'icon-empty', label: 'Icon · trống', filled: false, icon: true },
        { key: 'icon-value', label: 'Icon · có giá trị', filled: true, icon: true },
        ...s.slice(2),
      ];
    }
    // tag-input không có trạng thái lỗi/thành công.
    if (this.fam() === 'tag-input') return s.filter((x) => !x.state);
    return s;
  });

  readonly variantName: Record<Variant, string> = {
    outlined: 'Bordered',
    filled: 'With background',
    standard: 'Default',
  };

  /** Icon theo cỡ ô — Figma: 16px cho sm/base, 20px cho lg/xl. */
  iconPx(size: Size): number {
    return size === 'lg' || size === 'xl' ? 20 : 16;
  }

  // ── Dữ liệu mẫu ─────────────────────────────────────────────────────
  readonly classOptions: SelectOption[] = [
    { value: '10a1', label: 'Lớp 10A1' },
    { value: '10a2', label: 'Lớp 10A2' },
    { value: '11a1', label: 'Lớp 11A1' },
    { value: '11a2', label: 'Lớp 11A2' },
    { value: '12a1', label: 'Lớp 12A1' },
    { value: '12a2', label: 'Lớp 12A2' },
    { value: '12a3', label: 'Lớp 12A3' },
    { value: '12a4', label: 'Lớp 12A4' },
  ];
  /** Đủ nhiều để chip xuống 3 dòng ở ô ~260px. */
  readonly manyClasses = this.classOptions.map((o) => o.value);
  readonly tags = ['Toán', 'Vật lý', 'Hoá học'];
  readonly day = new Date(2026, 8, 28);
  readonly range: [Date, Date] = [new Date(2026, 8, 1), new Date(2026, 8, 30)];
  readonly longText = 'Học sinh làm bài đầy đủ,\ntrình bày rõ ràng,\ncần luyện thêm phần hình học.';
}
