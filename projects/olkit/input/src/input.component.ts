import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
  forwardRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlFieldFrame } from '@edmicro/olkit/forms-shared';
import { OlFieldLabel } from '@edmicro/olkit/forms-shared';
import {
  FIELD_PADDING_END,
  FIELD_PADDING_START,
  type FloatingVariant,
} from '@edmicro/olkit/forms-shared';
import { fieldLabelLayout, type LabelPosition } from '@edmicro/olkit/forms-shared';

export type InputSize = 'sm' | 'base' | 'lg' | 'xl';
/**
 * Figma `ol-input` #1149:46826 trục `State` có bảy giá trị:
 * `Initial | Focus/Typing | Filled | Disabled | Read-only | Success | Danger`
 * — **không có `warning`**. Giá trị đó từng nằm trong union mà template không
 * có nhánh nào, nên `state="warning"` render y hệt `default`. Đã xoá.
 */
export type InputState = 'default' | 'error' | 'success';

let nextInputId = 0;

@Component({
  selector: 'ol-input',
  standalone: true,
  imports: [FormsModule, NgTemplateOutlet, OlIcon, OlFieldFrame, OlFieldLabel],
  templateUrl: './input.component.html',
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
      useExisting: forwardRef(() => OlInput),
      multi: true,
    },
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
      'info-circle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/> <path d="M12 16V12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <circle cx="12" cy="8.5" r="1" fill="currentColor"/> </svg>',
      'check-circle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/> <path d="M8.5 12.5L10.5 14.5L15.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </svg>',
      eye: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
      'eye-off':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    }),
  ],
})
export class OlInput implements ControlValueAccessor {
  /** Id tự sinh, dùng khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-input-${nextInputId++}`;

  readonly value = model<string>('');
  readonly type = input<string>('text');
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly helperText = input<string>('');
  /**
   * `model()` chứ không `input()`: Reactive Forms gọi `setDisabledState()` khi
   * form khoá/mở control, mà `input()` chỉ đọc nên không ghi được. Cách dùng
   * từ ngoài KHÔNG đổi — `[disabled]="true"` và `disabled()` vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly size = input<InputSize>('base');
  readonly state = input<InputState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly labelIcon = input<boolean>(false);
  readonly labelTooltip = input<string>('');
  /**
   * Tên trợ năng khi ô nhập KHÔNG có nhãn nhìn thấy được.
   *
   * `<label for>` chỉ render khi `label()` có chữ (`@if (label())` ở đầu
   * template), nên bố cục đặt chữ BÊN NGOÀI component — bảng lọc, thanh công
   * cụ, trang cài đặt — để lại một `<input>` hoàn toàn không tên. Có `label()`
   * thì không cần truyền cái này; hai thứ cùng lúc thì `aria-label` thắng và
   * người dùng bàn phím nghe một đằng, nhìn một nẻo.
   */
  readonly ariaLabel = input<string>('');
  readonly prefixText = input<string>('');
  readonly suffixText = input<string>('');
  readonly addOnIcon = input<boolean>(false);
  readonly leftIcon = input<boolean>(false);
  readonly rightIcon = input<boolean>(false);

  /**
   * Hiện nút xoá khi ô có chữ.
   *
   * Mặc định **TẮT**, khác `ol-select` và `ol-datepicker` (mặc định bật).
   * Lý do: hai cái kia chọn từ danh sách nên xoá là thao tác thường gặp, còn
   * ô nhập chữ thì người dùng vẫn chọn-hết-rồi-gõ-đè như mọi ô nhập khác.
   * Bật sẵn cho MỌI `ol-input` đang chạy là thêm một nút vào giao diện của
   * người khác mà họ không yêu cầu.
   */
  readonly clearable = input<boolean>(false);

  /** Tên trợ năng của nút xoá. Đổi được khi ô có nghĩa cụ thể. */
  readonly clearAriaLabel = input<string>('Xoá nội dung');

  /** Phát khi người dùng bấm nút xoá — nơi dùng biết để tải lại danh sách. */
  readonly cleared = output<void>();

  /**
   * Thêm nút "con mắt" đổi giữa `type="password"` và `type="text"` để người
   * dùng xem lại chuỗi đã gõ (hộp đặt lại mật khẩu, thêm QTV, đổi mật khẩu).
   * Chỉ có tác dụng khi `type="password"` — type khác bỏ qua. Mặc định TẮT để
   * không tự chèn nút vào các ô mật khẩu đã dựng theo kiểu "chỉ hiện nút khi
   * cấu hình rõ".
   */
  readonly passwordToggle = input<boolean>(false);

  /** Tên trợ năng nút đổi — đổi theo trạng thái đang hiện hay đang ẩn. */
  readonly passwordShowAriaLabel = input<string>('Hiện mật khẩu');
  readonly passwordHideAriaLabel = input<string>('Ẩn mật khẩu');

  /**
   * Trạng thái con mắt: `true` = đang hiện (ô là `type="text"`), `false` = ẩn
   * (`type="password"`). Nối hai chiều khi app cần tự mở, vd vừa tạo mật khẩu ngẫu nhiên;
   * không nối thì ô tự giữ.
   */
  readonly passwordVisible = model<boolean>(false);

  readonly rightHelperText = input<string>('');
  readonly id = input<string>('');

  /**
   * Nhãn nổi: `label` nằm TRONG khung, nổi lên khi focus hoặc có chữ — thay
   * cho nhãn phía trên ô. Xem `OlFieldFrame`.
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

  /** Có chữ → nhãn nổi. `0` (input number) là CÓ giá trị. */
  readonly hasValue = computed(() => {
    const v = this.value() as unknown;
    return v !== '' && v !== null && v !== undefined;
  });

  /** Id thực dùng: ưu tiên id do nơi gọi truyền, không thì dùng id tự sinh. */
  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);

  /** Nối ô nhập với dòng gợi ý/lỗi cho trình đọc màn hình. */
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));

  /** Báo trạng thái lỗi cho công nghệ trợ giúp. */
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  /**
   * Padding ngang của ô nhập, theo Figma ol-input:
   * sm 10px · base 12px · lg 14px · xl 16px.
   *
   * Phải gom vào một chuỗi thay vì dùng [class.px-2.5] trên template —
   * Angular cắt phần sau dấu chấm nên [class.px-2.5] render ra "px-2",
   * lệch 2px so với thiết kế.
   */
  readonly paddingClasses = computed(() => {
    const start = this.hasLeadingIcon() ? 'ps-0' : FIELD_PADDING_START[this.size()];
    const end =
      this.hasTrailingIcon() || this.showClear() || this.showPasswordToggle()
        ? 'pe-0'
        : FIELD_PADDING_END[this.size()];
    return `${start} ${end}`;
  });

  /**
   * Khoảng icon ↔ chữ đúng 8px (`FIELD_ICON_GAP`): icon mang lề đầu/cuối của
   * khung, ô gõ bỏ lề phía có icon. Khung KHÔNG có `gap` — add-on chữ/icon
   * phải sát ô gõ (Figma Type=Add-on: gap 0).
   */
  protected readonly hasLeadingIcon = computed(() => this.leftIcon() && !this.addOnIcon());
  protected readonly hasTrailingIcon = computed(
    () => this.rightIcon() || this.state() === 'error' || this.state() === 'success',
  );
  protected readonly showClear = computed(
    () => this.clearable() && !!this.value() && !this.disabled() && !this.readonly(),
  );

  /** Chỉ hiện nút con mắt khi type gốc là password + cấu hình bật + ô sửa được. */
  protected readonly showPasswordToggle = computed(
    () =>
      this.type() === 'password' && this.passwordToggle() && !this.disabled() && !this.readonly(),
  );

  /**
   * Kiểu thật của `<input>`: `password` khi đang ẩn, `text` khi đang hiện.
   * Giữ nguyên cho các type khác (`text`, `number`, `email`, ...).
   */
  protected readonly effectiveType = computed(() => {
    if (this.type() === 'password' && this.passwordToggle() && this.passwordVisible()) {
      return 'text';
    }
    return this.type();
  });

  protected togglePasswordVisibility(ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    this.passwordVisible.update((v) => !v);
  }
  protected readonly leadIconClasses = computed(
    () =>
      `flex shrink-0 items-center pe-2 ${FIELD_PADDING_START[this.size()]} text-body-subtle pointer-events-none`,
  );
  /** Nút xoá đứng trước icon trạng thái thì để `ps-2` của icon tạo khoảng. */
  protected readonly clearClasses = computed(() =>
    this.actionClasses(this.showPasswordToggle() || this.hasTrailingIcon()),
  );
  protected readonly passwordToggleClasses = computed(
    () =>
      `${this.actionClasses(this.hasTrailingIcon())} relative pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']`,
  );
  /** Còn phần tử đứng sau thì để `ps-2` của nó tạo khoảng, không cộng đệm cuối của ô. */
  private actionClasses(followed: boolean): string {
    return `flex shrink-0 cursor-pointer items-center py-0.5 ps-2 text-body-subtle transition-colors hover:text-heading${followed ? '' : ` ${FIELD_PADDING_END[this.size()]}`}`;
  }
  protected readonly trailIconClasses = computed(
    () => `flex shrink-0 items-center ps-2 ${FIELD_PADDING_END[this.size()]}`,
  );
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

  /**
   * Xoá nội dung ô.
   *
   * `stopPropagation` vì nút nằm TRONG thẻ bọc: thiếu nó thì cú bấm lan ra
   * thẻ bọc, và ở component có hành vi bấm-để-mở (select, datepicker) sẽ mở
   * panel ngay sau khi xoá.
   */
  protected clearValue(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set('');
    this.onChange('');
    this.cleared.emit();
  }

  /** Gọi khi rời ô nhập — form dùng để đánh dấu `touched`. */
  protected markTouched(): void {
    this.onTouched();
  }
}
