import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  effect,
  input,
  model,
  signal,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  OlFieldFrame,
  OlFieldLabel,
  type FloatingVariant,
  fieldLabelLayout,
  type LabelPosition,
} from '@edmicro/olkit/forms-shared';
import { CommonModule } from '@angular/common';

let nextTagInputId = 0;

/**
 * Trục `Size` của Figma `ol-tag-input` (#1149:49173): `[sm|base|lg|xl]`.
 * Đo Figma — cao 36/40/48/52px, padding 8/10/12/14px, bo góc **12px ở cả bốn
 * size**, chữ 14px cho sm+base và 16px cho lg+xl. Code trước đây không có
 * trục size nào và dùng `rounded-xl` (24px).
 */
export type TagInputSize = 'sm' | 'base' | 'lg' | 'xl';

@Component({
  selector: 'ol-tag-input',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon, OlFieldFrame, OlFieldLabel],
  templateUrl: './tag-input.component.html',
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
      useExisting: forwardRef(() => OlTagInput),
      multi: true,
    },
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M18 6L6 18M6 6l12 12"/></svg>',
    }),
  ],
})
export class OlTagInput implements ControlValueAccessor {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-tag-input-${nextTagInputId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly tags = model<string[]>([]);
  readonly label = input<string>('');
  readonly placeholder = input<string>('Nhập từ khóa và nhấn Enter...');
  /**
   * `model()` chứ không `input()`: Reactive Forms gọi `setDisabledState()` khi
   * form khoá/mở control, mà `input()` chỉ đọc nên không ghi được. Cách dùng
   * từ ngoài KHÔNG đổi — `[disabled]="true"` và `disabled()` vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly helperText = input<string>('');
  readonly maxTags = input<number | undefined>(undefined);
  readonly id = input<string>('');
  readonly size = input<TagInputSize>('base');
  /**
   * Nhãn nổi: `label` nằm TRONG khung ở dòng đầu, nổi lên khi focus, đang gõ
   * hoặc đã có thẻ. Khung giãn nhiều dòng — nhãn nổi không đẩy thẻ.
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
    fieldLabelLayout(this.labelPosition(), this.floatingLabel()),
  );
  protected readonly labelBeside = computed(() => this.labelLayout() !== '');
  /** Kiểu nhãn nổi — Figma Bordered / With background / Default. */
  readonly floatingVariant = input<FloatingVariant>('outlined');

  /**
   * Gom chiều cao + padding vào MỘT chuỗi thay vì nhiều `[class.X]`: hai class
   * cùng thuộc tính đều nằm trên thẻ thì trình duyệt chọn theo thứ tự luật CSS
   * chứ không theo thứ tự class, nên các nhánh phải loại trừ nhau từ chỗ sinh.
   */
  readonly boxSizeClass = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'min-h-9 p-2';
      case 'lg':
        return 'min-h-12 p-3';
      case 'xl':
        return 'min-h-13 p-3.5';
      default:
        return 'min-h-10 p-2.5';
    }
  });

  readonly fieldTextClass = computed(() =>
    this.size() === 'lg' || this.size() === 'xl' ? 'text-base' : 'text-sm',
  );

  readonly inputValue = signal<string>('');

  @ViewChild('tagInputField') tagInputEl!: ElementRef<HTMLInputElement>;

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    // ⌘/Ctrl + Enter là phím gửi của biểu mẫu.
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) return;
    const text = this.inputValue().trim();

    if ((event.key === 'Enter' || event.key === ',') && text) {
      event.preventDefault();
      this.addTag(text);
    } else if (event.key === 'Backspace' && !this.inputValue() && this.tags().length > 0) {
      event.preventDefault();
      this.removeTag(this.tags().length - 1);
    }
  }

  addTag(tagText: string): void {
    const clean = tagText.replace(/,/g, '').trim();
    if (!clean) return;

    // `?? []`: `tags` là `model<string[]>([])`, nhưng bind `[tags]="undefined"`
    // ĐÈ MẤT giá trị mặc định — Angular chỉ dùng default khi input KHÔNG được
    // bind. Cùng lớp lỗi với `ol-badge`/`ol-textarea` — BUG-009.
    const existing = this.tags() ?? [];

    if (this.maxTags() !== undefined && existing.length >= (this.maxTags() ?? 0)) {
      return;
    }

    if (!existing.includes(clean)) {
      this.tags.update((current) => [...(current ?? []), clean]);
    }
    this.inputValue.set('');
  }

  removeTag(index: number): void {
    if (this.disabled()) return;
    this.tags.update((current) => current.filter((_, i) => i !== index));
  }

  focusInput(): void {
    if (!this.disabled() && this.tagInputEl) {
      this.tagInputEl.nativeElement.focus();
    }
  }
  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Bốn phương thức này là thứ Angular Forms gọi tới. Thiếu chúng thì
   * `formControlName` / `[formControl]` KHÔNG gắn được — dùng component trong
   * Reactive Forms là lỗi runtime "No value accessor for form control".
   */
  private onChange: (val: string[]) => void = () => {};
  private onTouched: () => void = () => {};

  /** Lần chạy đầu của `effect` không phải người dùng đổi — bỏ qua. */
  private initialized = false;

  constructor() {
    /**
     * Phát `onChange` từ MỘT chỗ. `tags` được `set()`/`update()` ở ba nơi
     * (thêm thẻ, gỡ thẻ, Backspace) — gọi `onChange` tại từng nơi thì chắc
     * chắn sót, và ai thêm nhánh thứ tư cũng sót tiếp. Cùng cách đã chốt cho
     * `isOpen` của `ol-select`.
     *
     * Bỏ qua lần chạy ĐẦU: `effect` chạy ngay khi dựng, mà lúc đó form chưa
     * đăng ký `onChange` và cũng chưa có thao tác nào của người dùng.
     */
    effect(() => {
      const v = this.tags();
      if (!this.initialized) {
        this.initialized = true;
        return;
      }
      this.onChange(v);
    });
  }

  writeValue(val: string[]): void {
    this.tags.set(val ?? []);
  }

  registerOnChange(fn: (val: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  /**
   * Gọi khi rời ô nhập — form dùng để đánh dấu `touched`.
   *
   * Trước đây hàm này KHÔNG được gọi ở đâu cả (template không có `(blur)`),
   * nên `onTouched()` chưa bao giờ chạy: Reactive Forms không đánh dấu control
   * là `touched`, và mọi kiểm tra dựa vào `ng-touched` im lặng không hoạt động.
   */
  protected markTouched(): void {
    this.onTouched();
  }
}
