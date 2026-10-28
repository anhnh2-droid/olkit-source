import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  QueryList,
  ViewChildren,
  computed,
  input,
  model,
  output,
  forwardRef,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';

let nextOtpInputId = 0;

/**
 * Trục `Size` của Figma `ol-otp-input` (#1149:49523): `[sm|base|lg|xl]`.
 * Đo Figma — ô vuông 36/40/48/52px, bo góc **12px ở cả bốn size**, chữ số
 * 16px cho sm+base và 24px cho lg+xl, đậm Semi Bold.
 *
 * Code trước đây không có trục size, dùng `w-11 h-12 sm:w-12 sm:h-14` (co
 * giãn theo bề rộng màn hình) và `rounded-xl` 24px. Figma không có trục
 * responsive nào, nên cỡ ô nay do nơi gọi chọn qua `size`.
 */
export type OtpInputSize = 'sm' | 'base' | 'lg' | 'xl';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'ol-otp-input',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './otp-input.component.html',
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
      useExisting: forwardRef(() => OlOtpInput),
      multi: true,
    },
  ],
})
export class OlOtpInput implements ControlValueAccessor {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-otp-input-${nextOtpInputId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly length = input<number>(6);
  readonly value = model<string>('');
  /**
   * `model()` chứ không `input()`: Reactive Forms gọi `setDisabledState()` khi
   * form khoá/mở control, mà `input()` chỉ đọc nên không ghi được. Cách dùng
   * từ ngoài KHÔNG đổi.
   */
  readonly disabled = model<boolean>(false);
  readonly label = input<string>('');
  readonly helperText = input<string>('');
  readonly masked = input<boolean>(false);
  readonly id = input<string>('');
  readonly size = input<OtpInputSize>('base');

  /**
   * Gom cỡ ô + cỡ chữ vào MỘT chuỗi thay vì nhiều `[class.X]`, để các nhánh
   * loại trừ nhau ngay từ chỗ sinh — hai class cùng thuộc tính cùng nằm trên
   * thẻ thì trình duyệt chọn theo thứ tự luật CSS, không theo thứ tự class.
   */
  readonly boxSizeClass = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'w-9 h-9 text-base';
      case 'lg':
        return 'w-12 h-12 text-2xl';
      case 'xl':
        return 'w-13 h-13 text-2xl';
      default:
        return 'w-10 h-10 text-base';
    }
  });

  readonly completed = output<string>();

  @ViewChildren('otpInput') inputElements!: QueryList<ElementRef<HTMLInputElement>>;

  get digits(): string[] {
    const val = this.value() || '';
    const len = this.length();
    const result: string[] = [];
    for (let i = 0; i < len; i++) {
      result.push(val[i] || '');
    }
    return result;
  }

  /**
   * `Array.from({length})` KHÔNG ném với số âm hay chuỗi (trả mảng rỗng), nên
   * chỗ này an toàn hơn `Array(n)` của `ol-rating`/`ol-carousel` — nhưng
   * `length = 999999` vẫn dựng gần một triệu ô nhập và treo trang. Trần 24 là
   * quá đủ cho mọi mã OTP.
   */
  get lengthArray(): number[] {
    const n = Math.floor(Number(this.length()));
    if (!Number.isFinite(n) || n < 0) return [];
    return Array.from({ length: Math.min(n, 24) }, (_, i) => i);
  }

  onInput(event: Event, index: number): void {
    const inputEl = event.target as HTMLInputElement;
    const inputVal = inputEl.value;

    let currentDigits = [...this.digits];

    if (inputVal.length > 1) {
      // User pasted into single input
      const cleanVal = inputVal.replace(/\D/g, '').slice(0, this.length());
      this.value.set(cleanVal);
      const nextFocusIdx = Math.min(cleanVal.length, this.length() - 1);
      this.focusIndex(nextFocusIdx);
      if (cleanVal.length === this.length()) {
        this.completed.emit(cleanVal);
      }
      return;
    }

    currentDigits[index] = inputVal.slice(-1);
    const newVal = currentDigits.join('');
    this.value.set(newVal);

    if (inputVal && index < this.length() - 1) {
      this.focusIndex(index + 1);
    }

    if (newVal.length === this.length() && !currentDigits.includes('')) {
      this.completed.emit(newVal);
    }
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace') {
      const currentDigits = [...this.digits];
      if (!currentDigits[index] && index > 0) {
        currentDigits[index - 1] = '';
        this.value.set(currentDigits.join(''));
        this.focusIndex(index - 1);
      } else {
        currentDigits[index] = '';
        this.value.set(currentDigits.join(''));
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusIndex(index - 1);
    } else if (event.key === 'ArrowRight' && index < this.length() - 1) {
      event.preventDefault();
      this.focusIndex(index + 1);
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasteData = event.clipboardData?.getData('text') || '';
    const cleanDigits = pasteData.replace(/\D/g, '').slice(0, this.length());
    if (cleanDigits) {
      this.value.set(cleanDigits);
      const nextFocusIdx = Math.min(cleanDigits.length, this.length() - 1);
      this.focusIndex(nextFocusIdx);
      if (cleanDigits.length === this.length()) {
        this.completed.emit(cleanDigits);
      }
    }
  }

  private focusIndex(idx: number): void {
    setTimeout(() => {
      const elements = this.inputElements?.toArray();
      if (elements && elements[idx]) {
        elements[idx].nativeElement.focus();
        elements[idx].nativeElement.select();
      }
    }, 10);
  }
  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Thiếu bốn phương thức này thì `formControlName` / `[formControl]` KHÔNG
   * gắn được — dùng trong Reactive Forms là lỗi runtime "No value accessor
   * for form control".
   */
  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  /** Lần chạy đầu của `effect` là lúc dựng, chưa phải người dùng đổi. */
  private initialized = false;

  constructor() {
    /**
     * Phát `onChange` từ MỘT chỗ thay vì gọi tại từng nơi `value` đổi — gọi
     * rải rác thì chắc chắn sót, và ai thêm nhánh mới cũng sót tiếp. Cùng cách
     * đã chốt cho `isOpen` của `ol-select` và `tags` của `ol-tag-input`.
     */
    effect(() => {
      const v = this.value();
      if (!this.initialized) {
        this.initialized = true;
        return;
      }
      this.onChange(v);
    });
  }

  writeValue(val: string): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
