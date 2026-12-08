import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  forwardRef,
  effect,
} from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type InputCounterSize = 'sm' | 'base' | 'lg' | 'xl' | 'md';

let nextInputCounterId = 0;

@Component({
  selector: 'ol-input-counter',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './input-counter.component.html',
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
      useExisting: forwardRef(() => OlInputCounter),
      multi: true,
    },
    provideOlIcons({
      minus:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 12h12"/></svg>',
      plus: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 5v14m-7-7h14"/></svg>',
    }),
  ],
})
export class OlInputCounter implements ControlValueAccessor {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-input-counter-${nextInputCounterId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly value = model<number>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  /**
   * `model()` chứ không `input()`: Reactive Forms gọi `setDisabledState()` khi
   * form khoá/mở control, mà `input()` chỉ đọc nên không ghi được. Cách dùng
   * từ ngoài KHÔNG đổi.
   */
  readonly disabled = model<boolean>(false);
  readonly size = input<InputCounterSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed(() => (this.size() === 'md' ? 'base' : this.size()));
  readonly label = input<string>('');
  readonly helperText = input<string>('');
  readonly id = input<string>('');

  /**
   * Ba cờ dưới đây khớp trục `Type` của Figma `ol-input-counter` (13 Type,
   * đọc 2026-09-16). Phần lớn Type chỉ khác BỀ RỘNG nên không cần input —
   * `With buttons` 144px · `Stacked placeholder` 192px · `With spaced buttons`
   * 320px đều là một ô hai nút. Ba cái này thì khác CẤU TRÚC thật:
   *
   *   Inline        variant HORIZONTAL — nhãn nằm CẠNH khối, không nằm trên
   *   Ghost input   ô nhập không nền không viền, khối gap 0 thay vì -1
   *   One button    một nút bên phải thay vì hai
   */

  /** Nhãn nằm cạnh khối thay vì phía trên (Figma Type=Inline). */
  readonly inline = input<boolean>(false);

  /** Bỏ nền và viền của khối (Figma Type=Ghost input). */
  readonly ghost = input<boolean>(false);

  /** Chỉ hiện nút tăng, bỏ nút giảm (Figma Type=One button). */
  readonly oneButton = input<boolean>(false);

  /** Vỏ ngoài: `inline` xếp ngang, mặc định xếp dọc. */
  protected readonly wrapperClasses = computed(() =>
    this.inline() ? 'flex w-full items-center gap-3' : 'w-full',
  );

  /** Nhãn: `inline` bỏ margin dưới vì nó nằm cạnh, không nằm trên. */
  protected readonly labelClasses = computed(() =>
    this.inline()
      ? 'shrink-0 text-sm font-medium text-heading'
      : 'block mb-1.5 text-sm font-medium text-heading',
  );

  /** Khối nút+ô: `ghost` bỏ nền, viền và đổ bóng. */
  protected readonly groupClasses = computed(() =>
    this.ghost()
      ? 'relative inline-flex items-center overflow-hidden'
      : 'relative inline-flex items-center rounded-md shadow-xs border border-default-medium bg-neutral-primary overflow-hidden',
  );

  /** Nút trong chế độ `ghost` cũng phải bỏ nền và đường ngăn. */
  protected readonly ghostNut = computed(() => (this.ghost() ? 'bg-transparent border-0' : ''));

  increment(): void {
    if (this.disabled()) return;
    const current = this.value() ?? 0;
    const nextVal = current + this.step();
    if (nextVal <= this.max()) {
      this.value.set(nextVal);
    }
  }

  decrement(): void {
    if (this.disabled()) return;
    const current = this.value() ?? 0;
    const nextVal = current - this.step();
    if (nextVal >= this.min()) {
      this.value.set(nextVal);
    }
  }
  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Thiếu bốn phương thức này thì `formControlName` / `[formControl]` KHÔNG
   * gắn được — dùng trong Reactive Forms là lỗi runtime "No value accessor
   * for form control".
   */
  private onChange: (val: number) => void = () => {};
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

  writeValue(val: number): void {
    this.value.set(val ?? 0);
  }

  registerOnChange(fn: (val: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
