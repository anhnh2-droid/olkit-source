import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

let uniqueRangeId = 0;

@Component({
  selector: 'ol-range',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './range.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlRange),
      multi: true,
    },
  ],
})
export class OlRange implements ControlValueAccessor {
  readonly value = model<number>(50);
  readonly minValue = model<number>(20);
  readonly maxValue = model<number>(80);
  readonly dualRange = input<boolean>(false);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly label = input<string>('');
  readonly helperText = input<string>('');
  readonly showValue = input<boolean>(false);
  readonly showTooltip = input<boolean>(false);
  readonly showMinMaxLabels = input<boolean>(false);
  readonly unit = input<string>('');
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly id = input<string>('');

  private readonly generatedId = `ol-range-${uniqueRangeId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  readonly helperId = computed(() => `${this.inputId()}-helper`);

  /**
   * Id riêng cho HAI tay trượt ở chế độ `dualRange`.
   *
   * Nhánh `dualRange` trước đây không có `[id]`, không `aria-label`, không
   * `aria-describedby` — `<label for>` ở trên trỏ vào `inputId()` mà không
   * input nào mang id đó. Đo `/range-slider`: **4/8 tay trượt không có tên**
   * trong cây trợ năng (BUG-025).
   *
   * Người dùng bàn phím nghe "slider" trống trơn, không biết mình đang kéo
   * đầu nào của khoảng.
   */
  readonly minThumbId = computed(() => `${this.inputId()}-min`);
  readonly maxThumbId = computed(() => `${this.inputId()}-max`);

  /**
   * Tên của từng tay trượt: ghép nhãn chung với vai trò.
   *
   * Có `label()` thì ra "Khoảng giá — giá trị nhỏ nhất"; không có thì lùi về
   * `ariaLabel()` của nơi gọi, rồi mới tới tên trần. KHÔNG để trống: ở chế độ
   * dual, `<label for>` chỉ nối được MỘT trong hai tay trượt.
   */
  readonly ariaLabel = input<string>('');
  readonly minThumbLabel = computed(() => {
    const base = this.label() || this.ariaLabel();
    return base ? `${base} — giá trị nhỏ nhất` : 'Giá trị nhỏ nhất';
  });
  readonly maxThumbLabel = computed(() => {
    const base = this.label() || this.ariaLabel();
    return base ? `${base} — giá trị lớn nhất` : 'Giá trị lớn nhất';
  });
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly singlePercentage = computed(() => {
    const min = this.min();
    const max = this.max();
    const val = this.value();
    if (max <= min) return 0;
    return Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100));
  });

  readonly dualMinPercentage = computed(() => {
    const min = this.min();
    const max = this.max();
    const val = this.minValue();
    if (max <= min) return 0;
    return Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100));
  });

  readonly dualMaxPercentage = computed(() => {
    const min = this.min();
    const max = this.max();
    const val = this.maxValue();
    if (max <= min) return 100;
    return Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100));
  });

  private onChange: (val: any) => void = () => {};
  private onTouched: () => void = () => {};

  onSingleChange(val: number): void {
    this.value.set(Number(val));
    this.onChange(Number(val));
    this.onTouched();
  }

  onMinChange(val: number): void {
    const num = Math.min(Number(val), this.maxValue());
    this.minValue.set(num);
    this.onChange([num, this.maxValue()]);
    this.onTouched();
  }

  onMaxChange(val: number): void {
    const num = Math.max(Number(val), this.minValue());
    this.maxValue.set(num);
    this.onChange([this.minValue(), num]);
    this.onTouched();
  }

  // CVA Implementation
  writeValue(val: any): void {
    if (this.dualRange() && Array.isArray(val)) {
      this.minValue.set(val[0] ?? this.min());
      this.maxValue.set(val[1] ?? this.max());
    } else if (typeof val === 'number') {
      this.value.set(val);
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
