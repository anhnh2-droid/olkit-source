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
  type FieldSize,
} from '@edmicro/olkit/forms-shared';
import { OlFieldFrame } from '@edmicro/olkit/forms-shared';
import { OlFieldLabel } from '@edmicro/olkit/forms-shared';

let nextRangeId = 0;

/** `joined`: lề cỡ − 4px `p-1` của khung (icon) và + icon + 8px (chữ). */
const JOINED_ICON_PAD: Record<FieldSize, string> = {
  sm: 'ps-1.5',
  base: 'ps-2',
  lg: 'ps-2.5',
  xl: 'ps-3',
};
const JOINED_TEXT_PAD: Record<FieldSize, string> = {
  sm: 'ps-7',
  base: 'ps-8',
  lg: 'ps-9.5',
  xl: 'ps-10',
};
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { OlDatepickerStateService } from './services/datepicker-state.service';
import { OlDatepickerPopup } from './components/datepicker-popup/datepicker-popup.component';
import { DatepickerPreset, DatepickerSize, DateRange } from './datepicker.types';
import { formatDate, parseDate, startOfDay } from './utils/date-utils';
import { OlOverlayContainer, trackOverlayPosition } from '@edmicro/olkit/core';
import { fieldLabelLayout, type LabelPosition } from '@edmicro/olkit/forms-shared';

export type OlDateRangePickerVariant = 'dual-inputs' | 'joined';

@Component({
  selector: 'ol-date-range-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, OlDatepickerPopup, OlIcon, OlFieldFrame, OlFieldLabel],
  providers: [
    OlDatepickerStateService,
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlDateRangePicker),
      multi: true,
    },
    provideOlIcons({
      calendar:
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M2 12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C22 6.34315 22 8.22876 22 12V14C22 17.7712 22 19.6569 20.8284 20.8284C19.6569 22 17.7712 22 14 22H10C6.22876 22 4.34315 22 3.17157 20.8284C2 19.6569 2 17.7712 2 14V12Z" stroke="currentColor" stroke-width="1.5"/> <path d="M7 4V2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <path d="M17 4V2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <path d="M2.5 9H21.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <path d="M18 17C18 17.5523 17.5523 18 17 18C16.4477 18 16 17.5523 16 17C16 16.4477 16.4477 16 17 16C17.5523 16 18 16.4477 18 17Z" fill="currentColor"/> <path d="M18 13C18 13.5523 17.5523 14 17 14C16.4477 14 16 13.5523 16 13C16 12.4477 16.4477 12 17 12C17.5523 12 18 12.4477 18 13Z" fill="currentColor"/> <path d="M13 17C13 17.5523 12.5523 18 12 18C11.4477 18 11 17.5523 11 17C11 16.4477 11.4477 16 12 16C12.5523 16 13 16.4477 13 17Z" fill="currentColor"/> <path d="M13 13C13 13.5523 12.5523 14 12 14C11.4477 14 11 13.5523 11 13C11 12.4477 11.4477 12 12 12C12.5523 12 13 12.4477 13 13Z" fill="currentColor"/> <path d="M8 17C8 17.5523 7.55228 18 7 18C6.44772 18 6 17.5523 6 17C6 16.4477 6.44772 16 7 16C7.55228 16 8 16.4477 8 17Z" fill="currentColor"/> <path d="M8 13C8 13.5523 7.55228 14 7 14C6.44772 14 6 13.5523 6 13C6 12.4477 6.44772 12 7 12C7.55228 12 8 12.4477 8 13Z" fill="currentColor"/> </svg>',
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
    }),
  ],
  templateUrl: './date-range-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    /**
     * KHÔNG đặt `w-full` / `max-w-*` ở đây. Template đã khai chúng CÓ ĐIỀU KIỆN
     * (`[class.w-full]="!inline()"`, `[class.max-w-xl]="!inline()"`) vì chế độ
     * inline dựng lịch thật, rộng hơn ô nhập nhiều. Đặt thêm ở host là áp VÔ
     * ĐIỀU KIỆN và đè mất ý định đó.
     *
     * Hệ quả đo được trên /datepicker (2026-09-16): host `max-w-md` ghim 448px
     * trong khi popup dải ngày cần 716px — popup phá khung cha, mép phải 1093px
     * ở khung 768px, **54 nút ngày nằm ngoài màn không bấm được**.
     */
    class: 'relative inline-block',
    '[class.z-dropdown]': 'isOpen()',
  },
})
export class OlDateRangePicker implements ControlValueAccessor {
  /**
   * Trạng thái lịch (ngày đang xem, khoảng đã chọn…). Tên cũ `state` nhường
   * cho input `state` (lỗi / thành công) — cùng tên với mọi ô nhập khác.
   */
  readonly pickerState = inject(OlDatepickerStateService);
  private readonly hostEl: ElementRef;

  // Inputs & Models
  readonly value = model<DateRange | null>(null);
  readonly startPlaceholder = input<string>('Ngày bắt đầu');
  readonly endPlaceholder = input<string>('Ngày kết thúc');
  readonly label = input<string>('');
  /** Lỗi / thành công — cùng thang `FIELD_STATE` với mọi ô nhập khác. */
  readonly state = input<FieldState>('default');
  /**
   * Nhãn nổi. `joined`: một nhãn (`label`) cho cả khung. `dual-inputs`: mỗi ô
   * một nhãn (`fromLabel` / `toLabel`), nổi riêng theo ô đó có ngày hay không.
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
  /**
   * `joined`: một nhãn cho cả khung → khung ngoài thành lưới. `dual-inputs`:
   * mỗi ô một nhãn ("Từ" / "Đến") → khung ngoài giữ cột dọc, từng CỘT thành lưới.
   */
  protected readonly stackClasses = computed(() =>
    this.labelBeside() && this.variant() !== 'dual-inputs'
      ? `${this.labelLayout()} gap-y-1.5 w-full`
      : 'flex flex-col gap-1.5 w-full',
  );
  protected readonly columnClasses = computed(() =>
    this.labelBeside() ? `${this.labelLayout()} gap-y-1.5` : 'flex flex-col gap-1.5',
  );
  /** Kiểu nhãn nổi — Figma Bordered / With background / Default. */
  readonly floatingVariant = input<FloatingVariant>('outlined');

  /**
   * Id hai ô `dual-inputs` — để `<label for>` nối được. Bản cũ hai nhãn
   * "Từ"/"Đến" KHÔNG có `for`, ô không có id: bấm nhãn không focus, trình đọc
   * màn hình đọc hai ô không tên.
   */
  private readonly uid = `ol-date-range-${nextRangeId++}`;
  readonly startInputId = `${this.uid}-start`;
  readonly endInputId = `${this.uid}-end`;
  readonly fromLabel = input<string>('Từ');
  readonly toLabel = input<string>('Đến');
  readonly showInfoIcon = input<boolean>(false);
  readonly variant = input<OlDateRangePickerVariant>('dual-inputs');
  readonly dualMonth = input<boolean>(true);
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
  readonly presets = input<DatepickerPreset[]>([]);
  readonly inline = input<boolean>(false);
  readonly size = input<DatepickerSize>('base');
  readonly clearable = input<boolean>(true);

  // Outputs
  readonly rangeChange = output<DateRange | null>();
  readonly dismissed = output<void>();

  // Internal state
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  /**
   * Hai ô nhập "Từ" / "Đến" — có ở CẢ hai dạng `dual-inputs` và `joined`
   * (hai nhánh `@if` loại trừ nhau nên mỗi lúc chỉ một cặp tồn tại).
   */
  private readonly startInputEl = viewChild<ElementRef<HTMLInputElement>>('startInputEl');
  private readonly endInputEl = viewChild<ElementRef<HTMLInputElement>>('endInputEl');
  /**
   * Ô NEO của popup — chỉ một trong hai tồn tại, theo `variant`:
   * - `dual-inputs`: lưới bọc hai cột "Từ" / "Đến". Đáy lưới là đáy hai ô
   *   (desktop) hoặc đáy ô "Đến" (mobile, hai ô xếp dọc).
   * - `joined`: khung `.ol-field-box` chứa cả hai ô.
   */
  private readonly dualInputs = viewChild<ElementRef<HTMLElement>>('dualInputs');
  private readonly fieldBox = viewChild<ElementRef<HTMLElement>>('fieldBox');
  /** Khung nhãn + ô + chữ trợ giúp — mép trên của nó là mép trên nhãn. */
  private readonly fieldRoot = viewChild<ElementRef<HTMLElement>>('fieldRoot');
  /**
   * Ô nhập nhận focus gần nhất — nơi trả focus về khi bấm "Hủy". Mặc định
   * `'start'`: mở popup bằng cú bấm vào khoảng trống giữa hai ô thì chưa ô
   * nào có focus, ô đầu là điểm vào tự nhiên.
   */
  private lastFocusedInput: 'start' | 'end' = 'start';
  private readonly overlayContainer: OlOverlayContainer;
  /** Hàm trả panel về chỗ cũ + hàm ngắt theo dõi vị trí. */
  private detachPanel: (() => void) | null = null;
  /** Hàm gỡ khỏi ngăn xếp Escape. `null` khi đang đóng. */
  private releaseEscape: (() => void) | null = null;
  /** Hàm gỡ theo dõi trần chiều cao popup. */
  private stopTrackingHeight: (() => void) | null = null;

  readonly isOpen = signal<boolean>(false);
  readonly startInputValue = signal<string>('');
  readonly endInputValue = signal<string>('');
  readonly isEditingStart = signal(false);
  readonly isEditingEnd = signal(false);
  private lastStartInputValue = '';
  private lastEndInputValue = '';

  readonly rangeDays = input<number | null>(null);
  readonly rangeMonths = input<number | null>(null);
  readonly rangeInclusive = input<boolean>(false);
  // Truyền năm vào (VD: 2025, 2026,...), chỉ cho phép chọn các ngày trong năm đó
  readonly yearAllowed = input<number | null>(null);

  /**
   * Có gì để xoá hay không — dựa vào CHỮ TRONG Ô, không chỉ `value`.
   * Cùng lý do với `ol-datepicker`: `value` chỉ đặt khi chuỗi phân tích được.
   */
  readonly hasContent = computed(
    () =>
      !!this.value()?.[0] ||
      !!this.value()?.[1] ||
      (this.startInputValue() ?? '').trim().length > 0 ||
      (this.endInputValue() ?? '').trim().length > 0,
  );

  readonly limitDateText = computed(() => {
    let displayText = '';
    if (this.rangeDays()) {
      displayText = `Giới hạn: ${this.rangeDays()} ngày`;
    } else if (this.rangeMonths()) {
      displayText = `Giới hạn: ${this.rangeMonths()} tháng`;
    } else if (this.yearAllowed()) {
      displayText = `Giới hạn: Trong năm ${this.yearAllowed()}`;
    }

    return displayText;
  });

  private onChange: (val: DateRange | null) => void = () => {};
  private onTouched: () => void = () => {};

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

      // Vào ngăn xếp Escape — chỉ lớp trên cùng đóng.
      this.releaseEscape ??= this.overlayContainer.register(
        () => this.onDismiss(),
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
       * Các `viewChild` này nằm trong nhánh không-`inline`, nên luôn có khi
       * popup đang mở.
       */
      if (!this.stopTrackingHeight) {
        const anchor = (this.dualInputs() ?? this.fieldBox())!.nativeElement;
        this.stopTrackingHeight = trackOverlayPosition(anchor, el, {
          maxHeightVar: '--ol-dp-max-height',
          topEdgeEl: this.fieldRoot()!.nativeElement,
        });
      }
    });

    // Sync external constraints into state
    effect(() => {
      const start = this.pickerState.rangeStart();
      const end = this.pickerState.rangeEnd();
      const allowedYear = this.yearAllowed();

      let minDate = this.minDate();
      let maxDate = this.maxDate();

      if (allowedYear !== null) {
        const yearStart = new Date(allowedYear, 0, 1);
        const yearEnd = new Date(allowedYear, 11, 31, 23, 59, 59, 999);
        minDate = minDate && minDate > yearStart ? minDate : yearStart;
        maxDate = maxDate && maxDate < yearEnd ? maxDate : yearEnd;
      }

      // Only limit while the user is choosing the end date.
      if (start && !end) {
        const rangeStart = startOfDay(start);
        const limit = this.rangeLimitEnd(rangeStart);

        if (limit) {
          if (!minDate || rangeStart > minDate) minDate = rangeStart;
          if (!maxDate || limit < maxDate) maxDate = limit;
        }
      }

      this.pickerState.minDate.set(minDate);
      this.pickerState.maxDate.set(maxDate);
      this.pickerState.daysDisabled.set(this.daysDisabled());
      this.pickerState.datesDisabled.set(this.datesDisabled());
      this.pickerState.datesEnabled.set(this.datesEnabled());
    });

    // Sync value changes to state and inputs
    effect(() => {
      const val = this.value();
      this.pickerState.initRange(val);

      if (!this.isEditingStart()) {
        const start = val && val[0] ? formatDate(val[0], this.format()) : '';
        this.startInputValue.set(start);
      }
      if (!this.isEditingEnd()) {
        const end = val && val[1] ? formatDate(val[1], this.format()) : '';
        this.endInputValue.set(end);
      }
    });
  }

  /**
   * Cỡ icon lịch theo `size` — cùng luật với `ol-datepicker`, xem chú thích
   * đầy đủ ở đó. Bốn icon lịch trong template này từng khoá cứng `size="sm"`
   * trong khi ô nhập co giãn theo `inputSizeClasses()`.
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

  /**
   * Chiều cao `h-*` cố định — cùng luật với `ol-datepicker`, xem chú thích đầy
   * đủ ở đó. Tài liệu BUG-019 chỉ nêu `ol-datepicker`, nhưng component này
   * dùng y hệt `py-2 / py-2.5 / py-3.5` nên lệch cùng một kiểu; sửa một nửa là
   * để lại đúng lỗi đó ở chỗ khác.
   */
  /**
   * Hai ô của dạng `dual-inputs`: icon lịch ở lề theo cỡ, chữ cách icon 8px.
   * Ô "Đến" mang nút xoá `absolute` nên lề phải chừa chỗ cho nó.
   */
  readonly inputSizeClasses = computed(() => this.inputClasses(false));
  readonly endInputClasses = computed(() => this.inputClasses(this.showClear()));

  private inputClasses(withClear: boolean): string {
    const size = this.size();
    const end = withClear ? FIELD_CLEAR_RESERVE_END[size] : FIELD_PADDING_END[size];
    return `${FIELD_HEIGHT[size]} ${PICKER_ICON_RESERVE_START[size]} ${end} ${FIELD_TEXT[size]} ${FIELD_RADIUS} ${FIELD_STATE[this.state()]}`;
  }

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
   * Dạng `joined`: khung có `p-1` (4px), nên icon lùi thêm lề cỡ − 4px để
   * mép icon cách viền đúng lề cỡ như mọi ô; chữ cách icon 8px.
   */
  protected readonly joinedIconPadClass = computed(() => JOINED_ICON_PAD[this.size()]);

  /**
   * Cỡ cho biến thể `joined` — khung bọc mang viền, hai input bên trong trong
   * suốt. Phải tách khỏi `inputSizeClasses()`: ở đây chiều cao thuộc về KHUNG,
   * không thuộc về input.
   *
   * Trước đây nhánh `joined` khoá cứng `text-sm py-2` nên `[size]` không có
   * tác dụng gì. Đo /datepicker: `dual-inputs` ra 40px theo `h-10`, còn
   * `joined` luôn **36px** ở mọi cỡ — suy từ `py-2` + cỡ chữ, không theo thang
   * `h-*` của họ form. Đúng lỗi BUG-019 đã sửa cho `ol-datepicker`, sót lại ở
   * nhánh này.
   *
   * Khung có `p-1` = 4px mỗi cạnh, nên input con lùi 8px để TỔNG chiều cao
   * khớp thang: h-9 → h-7, h-10 → h-8, h-12 → h-10, h-13 → h-11.
   */
  readonly joinedWrapperClasses = computed(
    () => `${this.joinedHeight()} ${FIELD_STATE[this.state()]}`,
  );

  private readonly joinedHeight = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'h-9';
      case 'lg':
        return 'h-12';
      case 'xl':
        return 'h-13';
      case 'base':
      default:
        return 'h-10';
    }
  });

  /** Input bên trong khung `joined` — trừ đi `p-1` của khung. */
  readonly joinedInputClasses = computed(() => {
    const pad = JOINED_TEXT_PAD[this.size()];
    switch (this.size()) {
      case 'sm':
        return `h-7 text-xs ${pad}`;
      case 'lg':
        return `h-10 text-base ${pad}`;
      case 'xl':
        return `h-11 text-base ${pad}`;
      case 'base':
      default:
        return `h-8 text-sm ${pad}`;
    }
  });

  // ControlValueAccessor
  writeValue(val: DateRange | null): void {
    if (Array.isArray(val)) {
      const start = val[0] ? startOfDay(val[0]) : null;
      const end = val[1] ? startOfDay(val[1]) : null;
      this.value.set([start, end]);
    } else {
      this.value.set(null);
    }
  }

  registerOnChange(fn: (val: DateRange | null) => void): void {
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
      this.pickerState.initRange(this.value());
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
    if (Array.isArray(val)) {
      const start = val[0] ? startOfDay(val[0]) : null;
      const end = val[1] ? startOfDay(val[1]) : null;

      // Cập nhật live preview vào các ô input
      if (start) {
        this.startInputValue.set(formatDate(start, this.format()));
      }
      if (end) {
        this.endInputValue.set(formatDate(end, this.format()));
      }

      // Nếu ở chế độ nhúng Inline: tự động đồng bộ giá trị ra ngoài
      if (this.inline()) {
        const newRange: DateRange = [start, end];
        this.value.set(newRange);
        this.onChange(newRange);
        this.rangeChange.emit(newRange);
      }
    }
  }

  onPopupApply(): void {
    const start = this.pickerState.rangeStart();
    const end = this.pickerState.rangeEnd();
    if (start && end) {
      const newRange: DateRange = [start, end];
      this.value.set(newRange);
      this.onChange(newRange);
      this.rangeChange.emit(newRange);
      this.startInputValue.set(formatDate(start, this.format()));
      this.endInputValue.set(formatDate(end, this.format()));
      if (!this.inline()) {
        // Khoảng đã đủ hai đầu → focus về ô "Đến": Tab kế tiếp đi tiếp ra
        // trường sau component, đúng như vừa gõ xong ngày kết thúc.
        this.closeAfterPick('end');
      }
    }
  }

  onPopupCancel(): void {
    if (!this.inline()) {
      this.restoreFromValue();
      this.closeAfterPick(this.lastFocusedInput);
    }
  }

  onDismiss(): void {
    if (!this.isOpen()) return;
    this.restoreFromValue();
    this.closePopup();
    this.dismissed.emit();
  }

  /** Ghi nhận ô nhập vừa nhận focus — xem `lastFocusedInput`. */
  onInputFocus(which: 'start' | 'end'): void {
    this.lastFocusedInput = which;
  }

  /**
   * Đóng popup SAU MỘT THAO TÁC TRONG PANEL ("Xác nhận", "Hủy") và trả focus
   * về ô nhập nếu focus đang lạc.
   *
   * Vì sao cần: ô ngày và nút footer là `<button>` thật, nên nhấn chuột là
   * trình duyệt dời focus vào nút trong panel. Đóng popup thì `@if` gỡ panel
   * khỏi DOM và focus rơi về `<body>` — Tab kế tiếp chạy từ đầu trang, trong
   * `ol-modal` là focus THOÁT khỏi bẫy focus. Đo trên Chrome: trong lúc chọn
   * focus ở các nút ngày (đúng), bấm "Xác nhận" xong thì về `<body>`.
   *
   * Cùng luật với `closeAfterPick` của `ol-datepicker` / `ol-select`: đọc
   * `activeElement` TRƯỚC khi đóng; chỉ kéo focus khi nó là `null`, `<body>`,
   * nằm trong panel, hoặc nằm trong host mà không phải một trong hai ô nhập
   * (focus đang ở sẵn một ô thì để yên). KHÔNG đặt vào `closePopup()`: bấm ra
   * ngoài / Escape cũng đi qua đó, và bấm ra ngoài thì focus đã ở đúng chỗ
   * người dùng chọn.
   *
   * @param target Ô nhận focus khi cần trả: `'end'` sau khi chốt khoảng,
   *   ô gần nhất sau khi huỷ.
   */
  private closeAfterPick(target: 'start' | 'end'): void {
    const host = this.hostEl.nativeElement as HTMLElement;
    const ownerDocument = host.ownerDocument;
    const active = ownerDocument?.activeElement ?? null;
    const startEl = this.startInputEl()?.nativeElement;
    const endEl = this.endInputEl()?.nativeElement;
    const panelEl = this.panel()?.nativeElement;
    const onInput = !!active && (active === startEl || active === endEl);
    const focusLost =
      !active ||
      active === ownerDocument.body ||
      (!!panelEl && panelEl.contains(active)) ||
      // Trong host nhưng không phải ô nhập — gồm cả panel khi `appendTo=null`.
      (!onInput && host.contains(active));

    this.closePopup();

    if (focusLost) (target === 'end' ? endEl : startEl)?.focus();
  }

  onPopupClear(): void {
    this.value.set(null);
    this.startInputValue.set('');
    this.endInputValue.set('');
    this.onChange(null);
    this.rangeChange.emit(null);
    this.pickerState.clear();
  }

  onStartInputChange(raw: string, event: Event): void {
    this.handleInputChange(raw, event, 'start');
  }

  onEndInputChange(raw: string, event: Event): void {
    this.handleInputChange(raw, event, 'end');
  }

  private handleInputChange(raw: string, event: Event, field: 'start' | 'end'): void {
    const input = event.target as HTMLInputElement;
    const caretStart = input.selectionStart ?? raw.length;
    const caretEnd = input.selectionEnd ?? caretStart;
    const parts = raw.split('/');
    const maxLength = [2, 2, 4]; // DD/MM/YYYY
    const tooLong = parts.some((part, index) => part.length > maxLength[index]);

    const lastValue = field === 'start' ? this.lastStartInputValue : this.lastEndInputValue;

    if (parts.length > 3 || tooLong || parts.some((part) => !/^\d*$/.test(part))) {
      this.restoreInput(input, lastValue, caretStart, caretEnd);
      return;
    }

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

        const parsed = new Date(year, month - 1, Number(parts[0]));
        const other = field === 'start' ? this.value()?.[1] : this.value()?.[0];
        const range: DateRange =
          field === 'start' ? [parsed, other || null] : [other || null, parsed];
        this.value.set(range);
        this.onChange(range);
        this.rangeChange.emit(range);
        this.pickerState.initRange(range);
      }
    }

    if (field === 'start') {
      this.isEditingStart.set(true);
      this.lastStartInputValue = corrected;
      this.startInputValue.set(corrected);
    } else {
      this.isEditingEnd.set(true);
      this.lastEndInputValue = corrected;
      this.endInputValue.set(corrected);
    }

    input.value = corrected;
    input.setSelectionRange(caretStart, caretEnd);

    if (!corrected.trim()) {
      const other = field === 'start' ? this.value()?.[1] : this.value()?.[0];
      const range: DateRange = field === 'start' ? [null, other || null] : [other || null, null];
      this.value.set(range);
      this.onChange(range);
      this.rangeChange.emit(range);
      this.pickerState.initRange(range);
    }
  }

  private restoreInput(input: HTMLInputElement, value: string, start: number, end: number): void {
    input.value = value;
    input.setSelectionRange(Math.min(start, value.length), Math.min(end, value.length));
  }

  onStartInputBlur(): void {
    const raw = this.startInputValue();
    const parsed = parseDate(raw, this.format());

    if (parsed) {
      const day = Number(raw.split('/')[0]);
      const lastDay = new Date(parsed.getFullYear(), parsed.getMonth() + 1, 0).getDate();
      parsed.setDate(Math.min(day, lastDay));

      const currentEnd = this.value()?.[1] || null;
      const range: DateRange = [parsed, currentEnd];
      this.value.set(range);
      this.onChange(range);
      this.rangeChange.emit(range);
      this.startInputValue.set(formatDate(parsed, this.format()));
    }

    this.isEditingStart.set(false);
  }

  onEndInputBlur(): void {
    const raw = this.endInputValue();
    const parsed = parseDate(raw, this.format());

    if (parsed) {
      const day = Number(raw.split('/')[0]);
      const lastDay = new Date(parsed.getFullYear(), parsed.getMonth() + 1, 0).getDate();
      parsed.setDate(Math.min(day, lastDay));

      const currentStart = this.value()?.[0] || null;
      const range: DateRange = [currentStart, parsed];
      this.value.set(range);
      this.onChange(range);
      this.rangeChange.emit(range);
      this.endInputValue.set(formatDate(parsed, this.format()));
    }

    this.isEditingEnd.set(false);
  }

  clearRange(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set(null);
    this.startInputValue.set('');
    this.endInputValue.set('');
    this.onChange(null);
    this.rangeChange.emit(null);
    this.pickerState.clear();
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
   * Phần tử được bấm có thuộc bộ chọn khoảng này không.
   *
   * Xem chú thích cùng tên ở `ol-datepicker` — hai component dùng chung cơ
   * chế. Range picker còn nhạy hơn: nó cần HAI cú bấm (ngày đầu, ngày cuối),
   * nên popup đóng sớm là người dùng không chọn nổi khoảng.
   *
   * Phải kiểm cả panel vì với `appendTo="body"` nó đã bị chuyển ra
   * `.ol-overlay-container`, không còn là con của host.
   */
  private ownsTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Node)) return false;
    const panelEl = this.panel()?.nativeElement;
    return this.hostEl.nativeElement.contains(target) || (!!panelEl && panelEl.contains(target));
  }

  private restoreFromValue(): void {
    const val = this.value();
    this.pickerState.initRange(val);
    this.startInputValue.set(val && val[0] ? formatDate(val[0], this.format()) : '');
    this.endInputValue.set(val && val[1] ? formatDate(val[1], this.format()) : '');
  }

  private rangeLimitEnd(start: Date): Date | null {
    const months = this.rangeMonths();
    const days = this.rangeDays();
    const inclusive = this.rangeInclusive();
    const from = startOfDay(start);
    const candidates: Date[] = [];

    if (months !== null && months > 0) {
      // Day 1 first so the month can't overflow (Jan 31 + 1 would become Mar 3).
      const end = new Date(from.getFullYear(), from.getMonth() + months, 1);
      const lastDay = new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate();
      const clamped = from.getDate() > lastDay;
      end.setDate(Math.min(from.getDate(), lastDay));

      // Inclusive: Jul 15 -> Aug 14. If clamped (Jan 31 -> Feb 28), that date
      // is already the end of the month, so don't subtract again.
      if (inclusive && !clamped) end.setDate(end.getDate() - 1);
      candidates.push(end);
    }

    if (days !== null && days > 0) {
      const end = new Date(from);
      end.setDate(end.getDate() + (inclusive ? days - 1 : days));
      candidates.push(end);
    }

    if (!candidates.length) return null;
    return candidates.reduce((a, b) => (a < b ? a : b));
  }

  /**
   * Đóng popup khi component bị huỷ.
   *
   * Bắt buộc với `appendTo="body"`: panel treo vào `<body>` nên Angular huỷ
   * component mà panel VẪN Ở LẠI. Chuyển trang khi đang mở lịch là để lại một
   * popup mồ côi không ai đóng được.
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
