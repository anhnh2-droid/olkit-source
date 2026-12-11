import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  computed,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  FIELD_HEIGHT,
  FIELD_CLEAR_RESERVE_END,
  FIELD_PADDING_END,
  FIELD_PADDING_START,
  FIELD_RADIUS,
  FIELD_STATE,
  FIELD_TEXT,
  FieldState,
  FloatingVariant,
  PICKER_ICON_RESERVE_START,
} from '@edmicro/olkit/forms-shared';
import { OlFieldFrame } from '@edmicro/olkit/forms-shared';
import { OlFieldLabel } from '@edmicro/olkit/forms-shared';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { OlDatepickerStateService } from './services/datepicker-state.service';
import { OlDatepickerPopup } from './components/datepicker-popup/datepicker-popup.component';
import { DatepickerSize } from './datepicker.types';
import { formatDate, parseDate, startOfDay } from './utils/date-utils';
import { OlOverlayContainer, trackOverlayPosition } from '@edmicro/olkit/core';
import { fieldLabelLayout, type LabelPosition } from '@edmicro/olkit/forms-shared';

let uniqueDatepickerId = 0;

@Component({
  selector: 'ol-datepicker',
  standalone: true,
  imports: [CommonModule, FormsModule, OlDatepickerPopup, OlIcon, OlFieldFrame, OlFieldLabel],
  providers: [
    OlDatepickerStateService,
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlDatepicker),
      multi: true,
    },
    provideOlIcons({
      calendar:
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M2 12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C22 6.34315 22 8.22876 22 12V14C22 17.7712 22 19.6569 20.8284 20.8284C19.6569 22 17.7712 22 14 22H10C6.22876 22 4.34315 22 3.17157 20.8284C2 19.6569 2 17.7712 2 14V12Z" stroke="currentColor" stroke-width="1.5"/> <path d="M7 4V2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <path d="M17 4V2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <path d="M2.5 9H21.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <path d="M18 17C18 17.5523 17.5523 18 17 18C16.4477 18 16 17.5523 16 17C16 16.4477 16.4477 16 17 16C17.5523 16 18 16.4477 18 17Z" fill="currentColor"/> <path d="M18 13C18 13.5523 17.5523 14 17 14C16.4477 14 16 13.5523 16 13C16 12.4477 16.4477 12 17 12C17.5523 12 18 12.4477 18 13Z" fill="currentColor"/> <path d="M13 17C13 17.5523 12.5523 18 12 18C11.4477 18 11 17.5523 11 17C11 16.4477 11.4477 16 12 16C12.5523 16 13 16.4477 13 17Z" fill="currentColor"/> <path d="M13 13C13 13.5523 12.5523 14 12 14C11.4477 14 11 13.5523 11 13C11 12.4477 11.4477 12 12 12C12.5523 12 13 12.4477 13 13Z" fill="currentColor"/> <path d="M8 17C8 17.5523 7.55228 18 7 18C6.44772 18 6 17.5523 6 17C6 16.4477 6.44772 16 7 16C7.55228 16 8 16.4477 8 17Z" fill="currentColor"/> <path d="M8 13C8 13.5523 7.55228 14 7 14C6.44772 14 6 13.5523 6 13C6 12.4477 6.44772 12 7 12C7.55228 12 8 12.4477 8 13Z" fill="currentColor"/> </svg>',
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
    }),
  ],
  templateUrl: './datepicker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    /**
     * KHÔNG đặt `w-full` / `max-w-*` ở đây. Template đã khai chúng CÓ ĐIỀU KIỆN
     * (`[class.w-full]="!inline()"`, `[class.max-w-sm]="!inline()"`) vì chế độ
     * inline dựng lịch thật, rộng hơn ô nhập nhiều. Đặt thêm ở host là áp VÔ
     * ĐIỀU KIỆN và đè mất ý định đó.
     *
     * Hệ quả đo được trên /datepicker (2026-09-16): host `max-w-sm` ghim 448px
     * trong khi popup dải ngày cần 716px — popup phá khung cha, mép phải 1093px
     * ở khung 768px, **54 nút ngày nằm ngoài màn không bấm được**.
     */
    class: 'relative',
    /**
     * `block w-full` CÓ ĐIỀU KIỆN, không phải class tĩnh.
     *
     * Ba ô cùng họ (`ol-input`, `ol-select`, `ol-textarea`) đều là
     * `block w-full` nên giãn đầy khung cha. Datepicker để `inline-block` nên
     * co theo nội dung — đặt bốn ô cạnh nhau trong một modal thì ô ngày hẹp
     * hơn hẳn: đo /modal ba ô kia 646px, ô ngày 345px.
     *
     * Vẫn KHÔNG đặt tĩnh: chế độ `inline` dựng lịch thật, rộng hơn ô nhập
     * nhiều, và `w-full` ở đó làm popup dải ngày phá khung cha — đo
     * /datepicker 2026-09-16: mép phải 1093px ở khung 768px, 54 nút ngày nằm
     * ngoài màn không bấm được.
     */
    '[class.block]': '!inline()',
    '[class.w-full]': '!inline()',
    '[class.inline-block]': 'inline()',
    '[class.z-dropdown]': 'isOpen()',
  },
})
export class OlDatepicker implements ControlValueAccessor {
  /**
   * Trạng thái lịch (ngày đang xem, khoảng đã chọn…). Tên cũ `state` nhường
   * cho input `state` (lỗi / thành công) — cùng tên với mọi ô nhập khác.
   */
  readonly pickerState = inject(OlDatepickerStateService);
  private readonly hostEl: ElementRef;

  /** Id do nơi gọi truyền; trống thì dùng id tự sinh bên dưới. */
  readonly id = input<string>('');

  /**
   * Id thực dùng cho ô nhập. Trước đây `ol-datepicker` là component form DUY
   * NHẤT không có id: nhãn `<label>` không có `for` nên trình đọc màn hình
   * không nối được nhãn với ô, và bấm vào nhãn cũng không focus.
   */
  private readonly generatedId = `ol-datepicker-${++uniqueDatepickerId}`;
  readonly inputId = computed(() => this.id() || this.generatedId);

  // Inputs & Models
  readonly value = model<Date | null>(null);
  readonly placeholder = input<string>('Chọn ngày');
  readonly label = input<string>('');
  /**
   * Trạng thái hiển thị — lỗi / thành công, cùng thang `FIELD_STATE` với mọi ô
   * nhập khác. Trước đây datepicker không có (tên `state` bị service chiếm).
   */
  readonly state = input<FieldState>('default');
  /**
   * Nhãn nổi: `label` nằm TRONG khung (sau icon lịch), nổi lên khi focus, mở
   * lịch hoặc đã có ngày (kể cả chữ đang gõ dở).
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
  /** Khung nhãn + ô: cột dọc (nhãn trên) hoặc lưới 2 cột (nhãn trái). */
  protected readonly stackClasses = computed(() =>
    this.labelBeside() ? `${this.labelLayout()} gap-y-1.5 w-full` : 'flex flex-col gap-1.5 w-full',
  );
  /** Kiểu nhãn nổi — Figma Bordered / With background / Default. */
  readonly floatingVariant = input<FloatingVariant>('outlined');
  readonly helperText = input<string>('');
  readonly required = input<boolean>(false);
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly format = input<string>('DD/MM/YYYY');
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  readonly daysDisabled = input<number[]>([]);
  readonly datesDisabled = input<Date[]>([]);
  readonly datesEnabled = input<Date[]>([]);
  // Truyền năm vào (VD: 2025, 2026,...), chỉ cho phép chọn các ngày trong năm đó
  readonly yearAllowed = input<number | null>(null);
  /**
   * Đẩy khung lịch ra `<body>` thay vì để trong cây DOM của component.
   *
   * **Mặc định `'body'`** (từ bản này). Trước đây mặc định `null` — panel nằm
   * trong cây DOM của component, nên hễ đặt vào modal / drawer / bảng có
   * `overflow: hidden` là bị cắt, và người dùng phải tự biết mà bật. Đo
   * /modal: khung modal có `z-index` + `backdrop-filter` nên TẠO STACKING
   * CONTEXT — z-index của lớp nổi không thoát ra được — và `overflow: hidden`
   * CẮT luôn phần tràn. Hai lỗi chồng nhau, z-index một mình không chữa nổi
   * cái thứ hai. Xem chú thích đầy đủ trong `OlOverlayContainer`.
   *
   * Đặt `null` để quay về hành vi cũ: cần khi CSS của nơi dùng nhắm vào panel
   * qua cây DOM (`.form-cua-toi ol-select .panel`) — selector kiểu đó chết khi
   * panel treo ra ngoài. Cùng tên và cùng ý nghĩa với `appendTo` của ng-select
   * và PrimeNG.
   */
  readonly appendTo = input<'body' | null>('body');

  readonly showFooter = input<boolean>(true);
  readonly inline = input<boolean>(false);
  readonly size = input<DatepickerSize>('base');
  readonly clearable = input<boolean>(true);

  // Outputs
  readonly dateChange = output<Date | null>();
  readonly timestampChange = output<number | null>();
  readonly isoChange = output<string | null>();
  readonly formattedChange = output<string>();

  // Internal state
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  /**
   * Ô nhập (`.ol-field-box`) — ô NEO của popup, và là nơi trả focus về sau khi
   * chọn (`closeAfterPick`).
   */
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  /** Khung nhãn + ô + chữ trợ giúp — mép trên của nó là mép trên nhãn. */
  private readonly fieldRoot = viewChild<ElementRef<HTMLElement>>('fieldRoot');
  private readonly overlayContainer: OlOverlayContainer;
  /** Hàm trả panel về chỗ cũ + hàm ngắt theo dõi vị trí. */
  private detachPanel: (() => void) | null = null;

  /**
   * Hàm gỡ khỏi ngăn xếp Escape. `null` khi popup đang đóng.
   *
   * Xem `OlOverlayContainer.register` — chỉ lớp TRÊN CÙNG đóng khi nhấn
   * Escape, nên datepicker mở trong modal không còn kéo modal đóng theo.
   */
  private releaseEscape: (() => void) | null = null;
  /** Hàm gỡ theo dõi trần chiều cao popup. */
  private stopTrackingHeight: (() => void) | null = null;

  readonly isOpen = signal<boolean>(false);
  readonly inputValue = signal<string>('');
  readonly isEditing = signal(false);
  private lastInputValue = '';

  /**
   * Có gì để xoá hay không — dựa vào CHỮ TRONG Ô, không chỉ `value`.
   *
   * `value` chỉ được đặt khi chuỗi phân tích thành ngày hợp lệ (`if (parsed)`
   * trong `onInputChange`). Gõ dở "15/0" thì ô đã có chữ mà `value` vẫn rỗng,
   * nên nút xoá không hiện — đúng lúc người dùng gõ sai và cần xoá đi gõ lại.
   * Đo /datepicker: gõ "15/0" nút không hiện, gõ đủ "15/03/2026" mới hiện.
   */
  readonly hasContent = computed(
    () => !!this.value() || (this.inputValue() ?? '').trim().length > 0,
  );

  private onChange: (val: Date | null) => void = () => {};
  private onTouched: () => void = () => {};

  private emitAllChanges(d: Date | null): void {
    this.dateChange.emit(d);
    this.timestampChange.emit(d ? d.getTime() : null);
    this.isoChange.emit(d ? d.toISOString() : null);
    this.formattedChange.emit(d ? formatDate(d, this.format()) : '');
  }

  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.hostEl = inject(ElementRef);

    this.overlayContainer = inject(OlOverlayContainer);
    /**
     * Chuyển panel ra `<body>` khi mở, trả về chỗ cũ khi đóng.
     *
     * Dùng `effect` chứ không gọi lúc mở: panel chỉ tồn tại khi `@if` đã dựng
     * xong, mà `viewChild` cập nhật SAU khi `isOpen` đổi — đọc `panel()` ngay
     * lúc mở sẽ ra `undefined`.
     */
    effect(() => {
      const open = this.isOpen();
      const el = this.panel()?.nativeElement;
      const raBody = this.appendTo() === 'body';

      if (!open || !el) {
        this.detachPanelNow();
        return;
      }

      // Vào ngăn xếp Escape khi mở. Đăng ký ở đây chứ không trong `openPopup`
      // để mọi đường mở popup đều đi qua — kể cả mở bằng bàn phím.
      this.releaseEscape ??= this.overlayContainer.register(
        () => this.closePopup(),
        (target) => this.ownsTarget(target),
      );

      // `appendTo="body"` chỉ đổi CHỖ TREO, không đổi cách định vị.
      if (raBody && !this.detachPanel) {
        this.detachPanel = this.overlayContainer.attach(el);
      }

      /**
       * MỘT bộ định vị duy nhất cho mọi trường hợp.
       *
       * Bản trước chạy hai đường song song: `appendTo="body"` thì Floating UI
       * đặt `position: fixed`, còn mặc định thì CSS `absolute top-full` cộng
       * một hàm riêng chỉ đặt trần chiều cao. Hai đường ghi đè nhau và chỉ
       * đường `body` mới biết lật lên trên — nên ca mặc định (phổ biến nhất)
       * vẫn đổ xuống dưới rồi bị đáy màn cắt cụt.
       *
       * Neo vào Ô NHẬP, không vào host (BUG-040, cùng lỗi BUG-039). Host chứa
       * cả nhãn và chữ trợ giúp, và bị kéo cao trong hàng flex/grid `stretch`
       * — neo vào host thì popup rơi dưới chữ trợ giúp, cách ô một khoảng
       * trống, hoặc bắt đầu ở mép nhãn trái.
       *
       * `topEdgeEl` = khung nhãn + ô: khi lật lên, popup nằm TRÊN nhãn `top` /
       * hàng nhãn nổi thay vì đè lên chúng.
       *
       * Cả hai `viewChild` nằm trong nhánh không-`inline`, nên luôn có khi
       * popup đang mở.
       */
      if (!this.stopTrackingHeight) {
        this.stopTrackingHeight = trackOverlayPosition(this.inputEl()!.nativeElement, el, {
          maxHeightVar: '--ol-dp-max-height',
          topEdgeEl: this.fieldRoot()!.nativeElement,
        });
      }
    });

    // Sync external constraints into state
    effect(() => {
      const allowedYear = this.yearAllowed();
      let minDate = this.minDate();
      let maxDate = this.maxDate();

      if (allowedYear !== null) {
        const yearStart = new Date(allowedYear, 0, 1);
        const yearEnd = new Date(allowedYear, 11, 31, 23, 59, 59, 999);

        minDate = minDate && minDate > yearStart ? minDate : yearStart;
        maxDate = maxDate && maxDate < yearEnd ? maxDate : yearEnd;
      }

      this.pickerState.minDate.set(minDate);
      this.pickerState.maxDate.set(maxDate);
      this.pickerState.daysDisabled.set(this.daysDisabled());
      this.pickerState.datesDisabled.set(this.datesDisabled());
      this.pickerState.datesEnabled.set(this.datesEnabled());
    });

    // Sync value changes to state and input string
    effect(() => {
      const val = this.value();
      this.pickerState.initSingle(val);

      // Don't replace the text under the user's caret while they're typing.
      if (!this.isEditing()) {
        this.inputValue.set(val ? formatDate(val, this.format()) : '');
      }
    });
  }

  /**
   * Chiều cao khai bằng `h-*` CỐ ĐỊNH, không suy từ `py-*` + cỡ chữ.
   *
   * Bản cũ dùng `py-2 / py-2.5 / py-3.5` nên chiều cao phụ thuộc `line-height`
   * của cỡ chữ và không bao giờ khớp thang `h-*` của họ form. Đo trên DOM thật
   * (`/datepicker` và `/forms`, 8 ô nhập hiển thị):
   *
   * | cỡ   | datepicker cũ | ol-input | lệch |
   * |------|---------------|----------|------|
   * | sm   | 34px          | 36px     | −2   |
   * | base | 42px          | 40px     | +2   |
   * | lg   | 54px          | 48px     | +6   |
   *
   * Đặt cạnh nhau trong một hàng là thấy so le ngay, nặng nhất ở `lg`.
   *
   * Thang `9/10/12` là chuẩn CHUNG của họ form, không phải chép riêng của
   * `ol-input`: `ol-timepicker` dùng `h-9/h-10/h-12`, `ol-select` dùng
   * `min-h-9/min-h-10/min-h-12`. Datepicker là component DUY NHẤT lạc thang.
   *
   * Bỏ `py-*`: chiều cao đã cố định thì đệm dọc chỉ ép chữ, giữ `px-*` cho đệm
   * ngang và `ps-*` cho chỗ icon lịch.
   */
  readonly inputSizeClasses = computed(() => `${this.sizeClasses()} ${FIELD_STATE[this.state()]}`);

  private readonly sizeClasses = computed(() => {
    const size = this.size();
    // Icon lịch ở lề theo cỡ, chữ cách icon 8px (`PICKER_ICON_RESERVE_START`).
    // Có nút xoá thì lề phải chừa chỗ cho nó — nút nằm `absolute`, không chừa
    // là chữ dài chạy xuống dưới nút.
    const end = this.showClear() ? FIELD_CLEAR_RESERVE_END[size] : FIELD_PADDING_END[size];
    return `${FIELD_HEIGHT[size]} ${PICKER_ICON_RESERVE_START[size]} ${end} ${FIELD_TEXT[size]} ${FIELD_RADIUS}`;
  });

  protected readonly showClear = computed(
    () => this.clearable() && this.hasContent() && !this.disabled(),
  );
  /**
   * `ms-px`/`me-px`: div bọc icon tính từ mép NGOÀI viền 1px của ô, còn đệm
   * ô tính từ mép trong. Nhãn nổi `filled`/`standard` không có viền hai bên
   * (chỉ gạch dưới) thì không bù.
   */
  private readonly sideBorder = computed(
    () => !this.floatingLabel() || this.floatingVariant() === 'outlined',
  );
  protected readonly leadPadClass = computed(
    () => `${this.sideBorder() ? 'ms-px ' : ''}${FIELD_PADDING_START[this.size()]}`,
  );
  protected readonly trailPadClass = computed(
    () => `${this.sideBorder() ? 'me-px ' : ''}${FIELD_PADDING_END[this.size()]}`,
  );

  /**
   * Cỡ icon lịch theo `size` của ô nhập.
   *
   * Bản cũ là `iconSizeClasses` trả chuỗi class trộn hai việc — kích thước
   * (`w-3.5 h-3.5`) lẫn đệm trái (`inset-s-3`) — và KHÔNG ai đọc: template khoá
   * cứng `size="sm"`. Đo /datepicker ngày 2026-09-15: ô cao 34/42/54 theo size
   * mà icon luôn 16×16, nên ở `lg` ô cao gấp rưỡi còn icon giữ nguyên.
   *
   * Trả tên cỡ của `ol-icon` thay vì chuỗi class: `xs`→w-3.5, `sm`→w-4,
   * `md`→w-5 khớp đúng ba giá trị bản cũ định dùng, và phần đệm để nguyên cho
   * div bọc (`ps-3.5`) lo — trộn vào đây là chỗ sinh lệch.
   */
  readonly iconSize = computed<'xs' | 'sm' | 'base'>(() => {
    switch (this.size()) {
      case 'sm':
        return 'xs';
      case 'lg':
      // `xl` dùng cùng cỡ icon với `lg`: thang icon của lib hết ở `base`,
      // không có bậc lớn hơn. Thiếu nhánh này thì `xl` rơi vào `default` và
      // ra icon `sm` — nhỏ hẳn so với ô cao 52px.
      case 'xl':
        return 'base';
      default:
        return 'sm';
    }
  });

  // ControlValueAccessor
  writeValue(val: Date | null | string): void {
    let d: Date | null = null;
    if (val instanceof Date) {
      d = startOfDay(val);
    } else if (typeof val === 'string' && val.trim()) {
      d = parseDate(val, this.format());
    }
    this.value.set(d);
  }

  registerOnChange(fn: (val: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  togglePopup(event?: MouseEvent): void {
    if (this.disabled() || this.inline()) return;
    this.isOpen.update((v) => !v);
    if (this.isOpen()) {
      this.pickerState.initSingle(this.value());
    } else {
      this.onTouched();
    }
  }

  closePopup(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.onTouched();
    }
  }

  onValueSelected(val: Date | [Date | null, Date | null]): void {
    if (val instanceof Date) {
      const selected = startOfDay(val);
      this.value.set(selected);
      this.onChange(selected);
      this.emitAllChanges(selected);
      if (!this.inline()) {
        this.closeAfterPick();
      }
    }
  }

  onPopupClear(): void {
    this.value.set(null);
    this.onChange(null);
    this.emitAllChanges(null);
    if (!this.inline()) {
      this.closeAfterPick();
    }
  }

  /**
   * Đóng popup SAU MỘT THAO TÁC TRONG PANEL (chọn ngày, "Hôm nay", "Xóa") và
   * trả focus về ô nhập nếu focus đang lạc.
   *
   * Vì sao cần: ô ngày là `<button>` thật, nên nhấn chuột vào ngày là trình
   * duyệt dời focus vào nút đó — nằm trong panel. Đóng popup thì `@if` gỡ
   * panel khỏi DOM và focus rơi về `<body>`. Tab kế tiếp chạy từ đầu trang:
   * trong `ol-modal` là focus THOÁT khỏi bẫy focus. Đo trên Chrome (trong
   * modal, `appendTo="body"`): sau khi chọn `activeElement` là `<body>`, Tab
   * kế tiếp nhảy ra link đầu trang.
   *
   * Phải đọc `activeElement` TRƯỚC `closePopup()` — đóng xong panel bị gỡ,
   * không còn biết focus từng ở trong panel hay không. Cùng luật với
   * `closeAfterPick` của `ol-select`.
   *
   * Chỉ chạy ở nhánh chọn — KHÔNG đặt vào `closePopup()`: đóng vì bấm ra ngoài
   * hay Tab đi chỗ khác thì focus đã đi đúng chỗ người dùng muốn, kéo về ô
   * nhập là cướp focus. Escape cũng đi qua `closePopup()` (ngăn xếp
   * `OlOverlayContainer`) nên hành vi của nó giữ nguyên.
   *
   * Không dùng `mousedown.preventDefault` trên ô ngày: chặn thế thì nút ngày
   * không bao giờ nhận focus khi bấm chuột, còn cách này không đụng tới việc
   * điều hướng trong lưới lịch.
   */
  private closeAfterPick(): void {
    const host = this.hostEl.nativeElement as HTMLElement;
    const ownerDocument = host.ownerDocument;
    const active = ownerDocument?.activeElement ?? null;
    const inputEl = this.inputEl()?.nativeElement;
    const panelEl = this.panel()?.nativeElement;
    const focusLost =
      !active ||
      active === ownerDocument.body ||
      (!!panelEl && panelEl.contains(active)) ||
      // Trong host nhưng không phải ô nhập — gồm cả panel khi `appendTo=null`.
      (active !== inputEl && host.contains(active));

    this.closePopup();

    if (focusLost) inputEl?.focus();
  }

  onInputChange(raw: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const caretStart = input.selectionStart ?? raw.length;
    const caretEnd = input.selectionEnd ?? caretStart;
    const parts = raw.split('/');
    const maxLength = [2, 2, 4]; // DD/MM/YYYY
    const tooLong = parts.some((part, index) => part.length > maxLength[index]);

    if (parts.length > 3 || tooLong || parts.some((part) => !/^\d*$/.test(part))) {
      this.restoreInput(input, this.lastInputValue, caretStart, caretEnd);
      return;
    }

    // Keep incomplete input editable; reject malformed separators or non-digits.
    if (parts.length > 3 || parts.some((part) => !/^\d*$/.test(part))) {
      this.restoreInput(input, this.lastInputValue, caretStart, caretEnd);
      return;
    }

    // Clamp two-digit day/month values as soon as they are entered.

    if (/^[2-9]$/.test(parts[1] ?? '')) {
      parts[1] = `0${parts[1]}`;
    }

    if (parts[0]?.length === 2) {
      parts[0] = String(Math.min(Number(parts[0]), 31)).padStart(2, '0');
    }
    if (parts[1]?.length === 2) {
      parts[1] = String(Math.min(Number(parts[1]), 12)).padStart(2, '0');
    }
    let corrected = parts.join('/');

    // Once complete, also clamp to the actual number of days in that month.
    if (
      parts.length === 3 &&
      parts[0].length === 2 &&
      parts[1].length === 2 &&
      parts[2].length === 4
    ) {
      const day = Number(parts[0]);
      const month = Number(parts[1]);
      const year = Number(parts[2]);

      if (month >= 1 && month <= 12) {
        const lastDay = new Date(year, month, 0).getDate();
        parts[0] = String(Math.min(day, lastDay)).padStart(2, '0');
        corrected = parts.join('/');

        const date = new Date(year, month - 1, Number(parts[0]));
        this.value.set(date);
        this.onChange(date);
        this.emitAllChanges(date);
        this.pickerState.initSingle(date);
      }
    }

    this.isEditing.set(true);
    this.lastInputValue = corrected;
    this.inputValue.set(corrected);

    // Restore the caret so correcting 32 → 31 or 13 → 12 doesn't move it.
    input.value = corrected;
    input.setSelectionRange(caretStart, caretEnd);

    if (!corrected.trim()) {
      this.value.set(null);
      this.onChange(null);
      this.emitAllChanges(null);
      this.pickerState.initSingle(null);
    }
  }

  private restoreInput(input: HTMLInputElement, value: string, start: number, end: number): void {
    input.value = value;
    input.setSelectionRange(Math.min(start, value.length), Math.min(end, value.length));
  }

  clearInput(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set(null);
    this.inputValue.set('');
    this.onChange(null);
    this.emitAllChanges(null);
    this.pickerState.clear();
  }

  onInputBlur(): void {
    const raw = this.inputValue();
    const parsed = parseDate(raw, this.format());

    if (parsed) {
      // Clamp the entered day to the last day of the entered month.
      // Use the parsed year/month, but the day from the raw input.
      const day = Number(raw.split('/')[0]);
      const lastDay = new Date(parsed.getFullYear(), parsed.getMonth() + 1, 0).getDate();

      parsed.setDate(Math.min(day, lastDay));

      this.value.set(parsed);
      this.onChange(parsed);
      this.emitAllChanges(parsed);
      this.inputValue.set(formatDate(parsed, this.format()));
    }

    this.isEditing.set(false);
  }

  /** Ngắt theo dõi vị trí và trả panel về chỗ cũ. Gọi được nhiều lần. */
  private detachPanelNow(): void {
    if (this.stopTrackingHeight) {
      this.stopTrackingHeight();
      this.stopTrackingHeight = null;
    }
    if (this.detachPanel) {
      this.detachPanel();
      this.detachPanel = null;
    }
    // Rời ngăn xếp Escape. Gọi được nhiều lần — hàm gỡ tự chặn lần thứ hai.
    this.releaseEscape?.();
    this.releaseEscape = null;
  }

  /**
   * Phần tử được bấm có thuộc datepicker này không.
   *
   * Ngăn xếp `OlOverlayContainer` gọi hàm này để biết một cú click là "trong"
   * hay "ngoài". Trước đây mỗi component tự nghe `document:click`, nên một cú
   * bấm ra ngoài đóng luôn MỌI lớp — mở datepicker trong modal rồi bấm nền là
   * mất cả hộp thoại đang điền dở. Đo /modal ngày 2026-09-24 xác nhận.
   *
   * ## Phải kiểm CẢ PANEL, không chỉ host
   *
   * Với `appendTo="body"` panel đã bị `overlayContainer.attach()` chuyển ra
   * `.ol-overlay-container` — không còn là con của host, nên click vào chính
   * popup bị coi là click ra ngoài. Đo /modal: bật `appendTo` rồi bấm một
   * ngày → popup ĐÓNG NGAY, range picker cần hai ngày nên người dùng không
   * chọn nổi ngày kết thúc.
   *
   * Tắt `appendTo` thì popup ở lại đúng — lỗi chỉ xuất hiện khi treo ra ngoài,
   * tức đúng ca sinh ra để dùng trong modal.
   */
  private ownsTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Node)) return false;
    const panelEl = this.panel()?.nativeElement;
    return this.hostEl.nativeElement.contains(target) || (!!panelEl && panelEl.contains(target));
  }

  /**
   * Đóng popup khi component bị huỷ.
   *
   * Bắt buộc với `appendTo="body"`: panel treo vào `<body>` chứ không phải cây
   * DOM của component, nên Angular huỷ component mà panel VẪN Ở LẠI. Chuyển
   * trang khi đang mở lịch là để lại một popup mồ côi không ai đóng được.
   */
  ngOnDestroy(): void {
    this.closePopup();

    /**
     * Gọi THẲNG `detachPanelNow()`, không trông vào `effect`.
     *
     * Việc trả panel về chỗ cũ nằm trong `effect()` ở constructor. Angular
     * DỪNG mọi effect của component ngay khi huỷ, nên `closePopup()` ở trên
     * đặt `isOpen = false` mà effect không bao giờ chạy để dọn.
     *
     * Với `appendTo="body"` panel đã treo vào `.ol-overlay-container` — không
     * còn là con của component — nên Angular xoá cây DOM của component mà panel
     * VẪN Ở LẠI. Nó mất luôn liên kết với ô nhập nên Floating UI trả về toạ độ
     * `(0, 0)`: popup nhảy lên góc trái trên màn hình và không cách nào đóng
     * được vì component đã biến mất. Đúng hiện tượng anh Vinh mô tả.
     *
     * Chỉ "thỉnh thoảng" vì nó cần popup ĐANG MỞ lúc chuyển trang; đóng trước
     * rồi mới chuyển thì effect đã kịp dọn.
     */
    this.detachPanelNow();
  }
}
