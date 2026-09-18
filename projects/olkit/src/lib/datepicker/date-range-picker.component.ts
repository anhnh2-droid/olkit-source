import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  HostListener,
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
import { OlIcon } from '../icon/icon.component';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { OlDatepickerStateService } from './services/datepicker-state.service';
import { OlDatepickerPopup } from './components/datepicker-popup/datepicker-popup.component';
import { DatepickerPreset, DatepickerSize, DateRange } from './datepicker.types';
import { formatDate, parseDate, startOfDay } from './utils/date-utils';
import { trackPopupMaxHeight } from './utils/popup-height';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';
import { OlPositioningService } from '../shared/services/positioning.service';

export type OlDateRangePickerVariant = 'dual-inputs' | 'joined';

@Component({
  selector: 'ol-date-range-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, OlDatepickerPopup, OlIcon],
  providers: [
    OlDatepickerStateService,
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlDateRangePicker),
      multi: true,
    },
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
  readonly state = inject(OlDatepickerStateService);
  private readonly hostEl = inject(ElementRef);

  // Inputs & Models
  readonly value = model<DateRange | null>(null);
  readonly startPlaceholder = input<string>('Ngày bắt đầu');
  readonly endPlaceholder = input<string>('Ngày kết thúc');
  readonly label = input<string>('');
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
   * Cần khi component nằm trong modal / drawer / bảng có `overflow: hidden`:
   * khung modal có `z-index` + `backdrop-filter` nên TẠO STACKING CONTEXT —
   * z-index của lớp nổi không thoát ra được — và `overflow: hidden` CẮT luôn
   * phần tràn. Hai lỗi chồng nhau, z-index một mình không chữa nổi cái thứ
   * hai. Xem chú thích đầy đủ trong `OlOverlayContainer`.
   *
   * Mặc định TẮT để không đổi hành vi mã đang chạy. Cùng tên và cùng ý nghĩa
   * với `appendTo` của ng-select và PrimeNG.
   */
  readonly appendTo = input<'body' | null>(null);

  readonly showFooter = input<boolean>(true);
  readonly presets = input<DatepickerPreset[]>([]);
  readonly inline = input<boolean>(false);
  readonly size = input<DatepickerSize>('base');
  readonly clearable = input<boolean>(true);

  // Outputs
  readonly rangeChange = output<DateRange | null>();

  // Internal state
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly overlayContainer = inject(OlOverlayContainer);
  private readonly positioning = inject(OlPositioningService);
  /** Hàm trả panel về chỗ cũ + hàm ngắt theo dõi vị trí. */
  private goPanel: (() => void) | null = null;
  private ngatTheoDoi: (() => void) | null = null;
  /** Hàm gỡ theo dõi trần chiều cao popup. */
  private stopTrackingHeight: (() => void) | null = null;

  readonly isOpen = signal<boolean>(false);
  readonly startInputValue = signal<string>('');
  readonly endInputValue = signal<string>('');

  private onChange: (val: DateRange | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    /**
     * Chuyển panel ra `<body>` khi mở, trả về chỗ cũ khi đóng.
     *
     * Dùng `effect` chứ không gọi lúc mở: panel chỉ tồn tại khi `@if` đã dựng
     * xong, mà `viewChild` cập nhật SAU khi `isOpen` đổi — đọc `panel()` ngay
     * lúc mở sẽ ra `undefined`.
     */
    effect(() => {
      const mo = this.isOpen();
      const el = this.panel()?.nativeElement;
      const raBody = this.appendTo() === 'body';

      /**
       * Trần chiều cao áp cho MỌI popup, kể cả khi KHÔNG `appendTo="body"` —
       * đó mới là ca mặc định và là ca đo được lỗi tràn đáy màn.
       *
       * Quản lý tách khỏi `donDepPanel()`: lần sửa trước đặt nó ngay trên
       * nhánh thoát bên dưới, mà nhánh đó gọi `donDepPanel()` khi `raBody` là
       * false — tức gỡ ngay cái vừa đặt trong cùng một lượt. Đo lại thấy biến
       * `--ol-dp-max-height` rỗng ở cả 10 popup.
       */
      if (mo && el) {
        if (!this.stopTrackingHeight) {
          this.stopTrackingHeight = trackPopupMaxHeight(
            this.hostEl.nativeElement as HTMLElement,
            el,
          );
        }
      } else if (this.stopTrackingHeight) {
        this.stopTrackingHeight();
        this.stopTrackingHeight = null;
      }

      if (!mo || !raBody || !el) {
        this.cleanupBodyPanel();
        return;
      }
      if (this.goPanel) return;

      this.goPanel = this.overlayContainer.gan(el);
      // Ra khỏi cây DOM thì `absolute` không neo theo ô nữa — phải tự định vị.
      const neoEl = this.hostEl.nativeElement as HTMLElement;
      el.style.position = 'fixed';
      this.ngatTheoDoi = this.positioning.autoUpdate(
        neoEl,
        el,
        (toaDo) => this.positioning.applyPosition(el, toaDo),
        { placement: 'bottom-start', offset: 6, flip: true, shift: true },
      );
    });

    // Sync external constraints into state
    effect(() => {
      this.state.minDate.set(this.minDate());
      this.state.maxDate.set(this.maxDate());
      this.state.daysDisabled.set(this.daysDisabled());
      this.state.datesDisabled.set(this.datesDisabled());
      this.state.datesEnabled.set(this.datesEnabled());
    });

    // Sync value changes to state and inputs
    effect(() => {
      const val = this.value();
      this.state.initRange(val);
      const start = val && val[0] ? formatDate(val[0], this.format()) : '';
      const end = val && val[1] ? formatDate(val[1], this.format()) : '';
      this.startInputValue.set(start);
      this.endInputValue.set(end);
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
        return 'base';
      default:
        return 'sm';
    }
  });

  readonly inputSizeClasses = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'py-2 px-3 text-xs rounded-lg';
      case 'lg':
        return 'py-3.5 px-4 text-base rounded-md';
      case 'base':
      default:
        return 'py-2.5 px-3.5 text-sm rounded-md';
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
      this.state.initRange(this.value());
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
    const start = this.state.rangeStart();
    const end = this.state.rangeEnd();
    if (start && end) {
      const newRange: DateRange = [start, end];
      this.value.set(newRange);
      this.onChange(newRange);
      this.rangeChange.emit(newRange);
      this.startInputValue.set(formatDate(start, this.format()));
      this.endInputValue.set(formatDate(end, this.format()));
      if (!this.inline()) {
        this.closePopup();
      }
    }
  }

  onPopupCancel(): void {
    if (!this.inline()) {
      // Khôi phục lại state về giá trị cũ đã lưu trước đó
      this.state.initRange(this.value());
      const val = this.value();
      this.startInputValue.set(val && val[0] ? formatDate(val[0], this.format()) : '');
      this.endInputValue.set(val && val[1] ? formatDate(val[1], this.format()) : '');
      this.closePopup();
    }
  }

  onPopupClear(): void {
    this.value.set(null);
    this.startInputValue.set('');
    this.endInputValue.set('');
    this.onChange(null);
    this.rangeChange.emit(null);
    this.state.clear();
  }

  onStartInputChange(val: string): void {
    this.startInputValue.set(val);
    const parsed = parseDate(val, this.format());
    const currentEnd = this.value()?.[1] || null;
    if (parsed) {
      const range: DateRange = [parsed, currentEnd];
      this.value.set(range);
      this.onChange(range);
      this.rangeChange.emit(range);
      this.state.initRange(range);
    }
  }

  onEndInputChange(val: string): void {
    this.endInputValue.set(val);
    const parsed = parseDate(val, this.format());
    const currentStart = this.value()?.[0] || null;
    if (parsed) {
      const range: DateRange = [currentStart, parsed];
      this.value.set(range);
      this.onChange(range);
      this.rangeChange.emit(range);
      this.state.initRange(range);
    }
  }

  clearRange(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set(null);
    this.startInputValue.set('');
    this.endInputValue.set('');
    this.onChange(null);
    this.rangeChange.emit(null);
    this.state.clear();
  }

  /** Ngắt theo dõi vị trí và trả panel về chỗ cũ. Gọi được nhiều lần. */
  private donDepPanel(): void {
    if (this.stopTrackingHeight) {
      this.stopTrackingHeight();
      this.stopTrackingHeight = null;
    }
    this.cleanupBodyPanel();
  }

  /** Chỉ gỡ phần `appendTo="body"`, KHÔNG đụng trần chiều cao. */
  private cleanupBodyPanel(): void {
    if (this.ngatTheoDoi) {
      this.ngatTheoDoi();
      this.ngatTheoDoi = null;
    }
    if (this.goPanel) {
      this.goPanel();
      this.goPanel = null;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.inline()) return;
    const path = event.composedPath();
    const clickedInside = path.includes(this.hostEl.nativeElement);
    if (!clickedInside) {
      this.closePopup();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closePopup();
  }
}
