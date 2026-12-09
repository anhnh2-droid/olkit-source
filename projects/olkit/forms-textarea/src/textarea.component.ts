import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  forwardRef,
} from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlFieldFrame } from '@edmicro/olkit/forms-shared';
import { OlFieldLabel } from '@edmicro/olkit/forms-shared';
import type { FloatingVariant } from '@edmicro/olkit/forms-shared';
import { fieldLabelLayout, type LabelPosition } from '@edmicro/olkit/forms-shared';

export type TextareaState = 'default' | 'error' | 'success';

let nextTextareaId = 0;

@Component({
  selector: 'ol-textarea',
  standalone: true,
  imports: [FormsModule, OlIcon, OlFieldFrame, OlFieldLabel],
  templateUrl: './textarea.component.html',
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
      useExisting: forwardRef(() => OlTextarea),
      multi: true,
    },
    provideOlIcons({
      link: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
      photo:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" stroke-width="1.5" x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="9" r="1" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 15l-5.197-5.197a2 2 0 0 0-2.828 0l-5.422 5.422a2 2 0 0 1-2.828 0L3 12"/></svg>',
      'arrow-right':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m5 12h14m-7-7l7 7-7 7"/></svg>',
      'mynaui:smile':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="M8 11c0 .57.383 1 .857 1h6.286c.474 0 .857-.43.857-1"/><circle cx="9.5" cy="8" r="1" fill="currentColor"/><circle cx="14.5" cy="8" r="1" fill="currentColor"/></svg>',
    }),
  ],
})
export class OlTextarea implements ControlValueAccessor {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-textarea-${nextTextareaId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  readonly value = model<string>('');
  readonly label = input<string>('');
  /**
   * Tên trợ năng khi control KHÔNG có nhãn nhìn thấy được. Cùng lý do với
   * `ol-input.ariaLabel`: `<label>` chỉ render khi `label()` có chữ, nên bố
   * cục đặt chữ BÊN NGOÀI component để lại một control hoàn toàn không tên.
   */
  readonly ariaLabel = input<string>('');
  readonly placeholder = input<string>('');
  readonly rows = input<number>(4);
  /**
   * `model()` chứ không `input()`: Reactive Forms gọi `setDisabledState()` khi
   * form khoá/mở control, mà `input()` chỉ đọc nên không ghi được. Cách dùng
   * từ ngoài KHÔNG đổi — `[disabled]="true"` và `disabled()` vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly helperText = input<string>('');
  readonly maxLength = input<number | undefined>(undefined);
  readonly showCharCount = input<boolean>(false);
  readonly state = input<TextareaState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly commentBox = input<boolean>(false);
  readonly id = input<string>('');
  /**
   * Nhãn nổi: `label` nằm TRONG khung ở dòng đầu, nổi lên khi focus hoặc có
   * chữ. Không áp cho `commentBox` (thẻ bình luận có bố cục riêng).
   */
  readonly floatingLabel = input<boolean>(false);
  /**
   * Nhãn `top` (trên ô, mặc định) hay `left` (cùng hàng, bên trái). Nhãn nổi
   * (`floatingLabel`) thắng — bật nó thì bỏ qua input này.
   */
  readonly labelPosition = input<LabelPosition>('top');
  /**
   * Độ rộng cột nhãn khi `labelPosition="left"` — độ dài CSS bất kỳ: `140px`,
   * `10rem`, `30%`. Bỏ trống = 8rem. Các ô trong cùng form đặt cùng một số thì
   * mép ô thẳng hàng.
   */
  readonly labelWidth = input<string>('');
  protected readonly labelLayout = computed(() =>
    fieldLabelLayout(this.labelPosition(), this.floatingLabel() && !this.commentBox()),
  );
  protected readonly labelBeside = computed(() => this.labelLayout() !== '');
  /** Kiểu nhãn nổi — Figma Bordered / With background / Default. */
  readonly floatingVariant = input<FloatingVariant>('outlined');

  readonly submitComment = output<string>();

  onSubmit(): void {
    // `?.` chứ không phải `.`: bind `[value]="undefined"` đè mất giá trị mặc
    // định của input (Angular chỉ dùng default khi KHÔNG bind). Cùng lớp lỗi
    // với `ol-badge` — BUG-009.
    if (this.value()?.trim()) {
      this.submitComment.emit(this.value());
    }
  }
  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Bốn phương thức này là thứ Angular Forms gọi tới. Thiếu chúng thì
   * `formControlName` / `[formControl]` KHÔNG gắn được — dùng component trong
   * Reactive Forms là lỗi runtime "No value accessor for form control".
   */
  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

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

  /** Gọi từ template mỗi khi giá trị đổi, để form biết. */
  protected emitChange(val: string): void {
    this.value.set(val);
    this.onChange(val);
  }

  /** Gọi khi rời ô nhập — form dùng để đánh dấu `touched`. */
  protected markTouched(): void {
    this.onTouched();
  }
}
