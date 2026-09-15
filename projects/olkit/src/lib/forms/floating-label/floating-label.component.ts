import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlIcon } from '../../icon/icon.component';

/**
 * Figma `ol-floating-label` #1149:50454 trục `Type` chỉ có
 * `Default | With background | Bordered` — ánh xạ sang `outlined`/`filled`.
 * `standard` không có trong thiết kế và template cũng **không có nhánh nào**
 * cho nó (grep ra 0 lượt), nên truyền vào là ra y hệt `outlined`. Đã xoá.
 */
export type FloatingLabelVariant = 'outlined' | 'filled';
/**
 * Figma `ol-floating-label` (#1149:50454) có `Size=[sm|base|lg|xl]`; code
 * trước đây thiếu `xl`. Đo trên Figma, `xl` giống hệt `lg` trừ chiều cao
 * (48 -> 52px) và padding dọc (12 -> 14px): cùng gap 8, cùng icon 20px,
 * cùng cỡ chữ 16px, cùng bo góc 12px.
 */
export type FloatingLabelSize = 'sm' | 'base' | 'lg' | 'xl';
export type FloatingLabelState = 'default' | 'error' | 'success';

let uniqueFloatingId = 0;

@Component({
  selector: 'ol-floating-label',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon],
  templateUrl: './floating-label.component.html',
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
      useExisting: forwardRef(() => OlFloatingLabel),
      multi: true,
    },
  ],
})
export class OlFloatingLabel implements ControlValueAccessor {
  readonly value = model<string>('');
  readonly label = input<string>('Floating label');
  readonly type = input<string>('text');
  readonly variant = input<FloatingLabelVariant>('outlined');
  readonly size = input<FloatingLabelSize>('base');
  readonly state = input<FloatingLabelState>('default');
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly errorText = input<string>('');
  readonly id = input<string>('');
  readonly autocomplete = input<string>('off');
  readonly labelBg = input<string>('');

  // Icon inputs
  readonly prefixIcon = input<string>('');
  readonly suffixIcon = input<string>('');
  readonly prefixVariant = input<string>('linear');
  readonly suffixVariant = input<string>('linear');

  readonly hasPrefix = computed(() => !!this.prefixIcon());
  readonly hasSuffix = computed(() => !!this.suffixIcon());

  readonly isFocused = signal<boolean>(false);

  readonly isFloated = computed(() => {
    const val = this.value();
    return this.isFocused() || (val !== '' && val !== null && val !== undefined);
  });

  private readonly generatedId = `ol-floating-${uniqueFloatingId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  onFocus(): void {
    if (this.disabled() || this.readonly()) return;
    this.isFocused.set(true);
  }

  onBlur(): void {
    this.isFocused.set(false);
    this.onTouched();
  }

  onModelChange(val: string): void {
    this.value.set(val);
    this.onChange(val);
  }

  // CVA Implementation
  writeValue(val: string): void {
    this.value.set(val || '');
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
