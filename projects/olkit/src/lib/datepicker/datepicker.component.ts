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
import { DatepickerSize } from './datepicker.types';
import { formatDate, parseDate, startOfDay } from './utils/date-utils';
import { trackPopupMaxHeight } from './utils/popup-height';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';
import { OlPositioningService } from '../shared/services/positioning.service';

let uniqueDatepickerId = 0;

@Component({
  selector: 'ol-datepicker',
  standalone: true,
  imports: [CommonModule, FormsModule, OlDatepickerPopup, OlIcon],
  providers: [
    OlDatepickerStateService,
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlDatepicker),
      multi: true,
    },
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
    class: 'relative inline-block',
    '[class.z-dropdown]': 'isOpen()',
  },
})
export class OlDatepicker implements ControlValueAccessor {
  readonly state = inject(OlDatepickerStateService);
  private readonly hostEl = inject(ElementRef);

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
  private readonly overlayContainer = inject(OlOverlayContainer);
  private readonly positioning = inject(OlPositioningService);
  /** Hàm trả panel về chỗ cũ + hàm ngắt theo dõi vị trí. */
  private goPanel: (() => void) | null = null;
  private ngatTheoDoi: (() => void) | null = null;
  /** Hàm gỡ theo dõi trần chiều cao popup. */
  private stopTrackingHeight: (() => void) | null = null;

  readonly isOpen = signal<boolean>(false);
  readonly inputValue = signal<string>('');

  private onChange: (val: Date | null) => void = () => {};
  private onTouched: () => void = () => {};

  private emitAllChanges(d: Date | null): void {
    this.dateChange.emit(d);
    this.timestampChange.emit(d ? d.getTime() : null);
    this.isoChange.emit(d ? d.toISOString() : null);
    this.formattedChange.emit(d ? formatDate(d, this.format()) : '');
  }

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

    // Sync value changes to state and input string
    effect(() => {
      const val = this.value();
      this.state.initSingle(val);
      this.inputValue.set(val ? formatDate(val, this.format()) : '');
    });
  }

  readonly inputSizeClasses = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'py-2 px-3 ps-9 text-xs rounded-lg';
      case 'lg':
        return 'py-3.5 px-4 ps-11 text-base rounded-md';
      case 'base':
      default:
        return 'py-2.5 px-3.5 ps-10 text-sm rounded-md';
    }
  });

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
      this.state.initSingle(this.value());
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
        this.closePopup();
      }
    }
  }

  onPopupClear(): void {
    this.value.set(null);
    this.onChange(null);
    this.emitAllChanges(null);
    if (!this.inline()) {
      this.closePopup();
    }
  }

  onInputChange(val: string): void {
    this.inputValue.set(val);
    const parsed = parseDate(val, this.format());
    if (parsed) {
      this.value.set(parsed);
      this.onChange(parsed);
      this.emitAllChanges(parsed);
      this.state.initSingle(parsed);
    } else if (!val.trim()) {
      this.value.set(null);
      this.onChange(null);
      this.emitAllChanges(null);
      this.state.initSingle(null);
    }
  }

  clearInput(event: MouseEvent): void {
    event.stopPropagation();
    this.value.set(null);
    this.inputValue.set('');
    this.onChange(null);
    this.emitAllChanges(null);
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
