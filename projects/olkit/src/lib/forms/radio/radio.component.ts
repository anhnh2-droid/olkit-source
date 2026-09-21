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

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type RadioSize = 'sm' | 'base' | 'lg' | 'md';

let uniqueRadioId = 0;

@Component({
  selector: 'ol-radio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './radio.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlRadio),
      multi: true,
    },
  ],
})
export class OlRadio implements ControlValueAccessor {
  readonly name = input<string>('');
  readonly value = input<any>(null);
  readonly selectedValue = model<any>(null);
  readonly modelValue = model<any>(null);
  readonly label = input<string>('');
  /**
   * Tên trợ năng khi control KHÔNG có nhãn nhìn thấy được. Cùng lý do với
   * `ol-input.ariaLabel`: `<label>` chỉ render khi `label()` có chữ, nên bố
   * cục đặt chữ BÊN NGOÀI component để lại một control hoàn toàn không tên.
   */
  readonly ariaLabel = input<string>('');
  readonly description = input<string>('');
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly size = input<RadioSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed(() => (this.size() === 'md' ? 'base' : this.size()));
  readonly card = input<boolean>(false);
  readonly id = input<string>('');
  readonly checked = input<boolean | null>(null);

  private readonly generatedId = `ol-radio-${uniqueRadioId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  private onChange: (val: any) => void = () => {};
  private onTouched: () => void = () => {};

  get isChecked(): boolean {
    if (this.checked() !== null) {
      return this.checked()!;
    }
    const current = this.selectedValue() !== null ? this.selectedValue() : this.modelValue();
    // Chưa chọn gì thì current là null. Không được so thẳng với value() —
    // khi value cũng chưa gán (cũng null) thì null === null cho ra true và
    // radio hiện như đã chọn ngay lúc vừa dựng.
    if (current === null || current === undefined) {
      return false;
    }
    return current === this.value();
  }

  onSelect(): void {
    if (this.disabled()) return;
    const val = this.value();
    this.selectedValue.set(val);
    this.modelValue.set(val);
    this.onChange(val);
    this.onTouched();
  }

  // CVA Implementation
  writeValue(val: any): void {
    this.selectedValue.set(val);
    this.modelValue.set(val);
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
