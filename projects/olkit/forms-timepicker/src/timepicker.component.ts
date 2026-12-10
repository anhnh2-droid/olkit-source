import {
  effect,
  inject,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  type OnDestroy,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { OlScrollArea } from '@edmicro/olkit/scroll-area';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  OlFieldFrame,
  OlFieldLabel,
  type FloatingVariant,
  FIELD_PADDING_X,
  FIELD_TEXT,
  fieldLabelLayout,
  type LabelPosition,
} from '@edmicro/olkit/forms-shared';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlOverlayContainer, trackOverlayPosition } from '@edmicro/olkit/core';

export type TimepickerFormat = '24h' | '12h';
/**
 * Figma `ol-timepicker` (#1149:52243) có `Size=[sm|base|lg|xl]`; code trước
 * đây thiếu `xl`. Đo Figma: cao 36/40/48/52px, bo góc 12px ở CẢ BỐN size,
 * cỡ chữ 14px cho sm+base và 16px cho lg+xl.
 */
export type TimepickerSize = 'sm' | 'base' | 'lg' | 'xl';
export type TimepickerState = 'default' | 'error' | 'success';

export interface TimeObject {
  hour: number;
  minute: number;
  period?: 'AM' | 'PM';
  formatted: string;
}

let uniqueTimepickerId = 0;

export type OlTimepickerAddonType = 'none' | 'left' | 'right';

@Component({
  selector: 'ol-timepicker',
  standalone: true,
  imports: [CommonModule, FormsModule, OlScrollArea, OlIcon, OlFieldFrame, OlFieldLabel],
  templateUrl: './timepicker.component.html',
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
      useExisting: forwardRef(() => OlTimepicker),
      multi: true,
    },
    provideOlIcons({
      'clock-circle':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 7v5l4 2"/></svg>',
    }),
  ],
})
export class OlTimepicker implements ControlValueAccessor, OnDestroy {
  readonly value = model<string>('');
  readonly label = input<string>('');
  /**
   * Tên trợ năng khi KHÔNG có `label()` nhìn thấy được. Có `label()` thì
   * `aria-labelledby` đã lo — không cần truyền cái này.
   */
  readonly ariaLabel = input<string>('');
  /**
   * Nhãn nổi: `label` nằm TRONG khung (sau icon đồng hồ), nổi lên khi focus,
   * mở bảng chọn hoặc đã có giờ. Có addon thì nhãn nằm trong ô, không trùm addon.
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
  readonly placeholder = input<string>('00:00');
  readonly format = input<TimepickerFormat>('24h');
  readonly size = input<TimepickerSize>('base');

  /**
   * Đệm ngang và cỡ chữ theo BẢNG CHUẨN họ form.
   *
   * Trước đây template ghim cứng `px-3.5` (14px cho mọi cỡ) và không đặt cỡ
   * chữ nào, nên nó thừa kế 16px mặc định. Đo trên /datepicker mục 8 ngày
   * 2026-09-24, đặt cạnh ba ô kia:
   *
   *   sm/base   timepicker chữ 16px · ba ô kia 14px
   *   mọi cỡ    timepicker đệm 14px · input 10/12/14/16px theo cỡ
   *
   * Gom vào MỘT chuỗi thay vì nhiều `[class.px-*]`: Angular cắt tên class ở
   * dấu chấm nên `[class.px-2.5]` render ra `px-2`, lệch 2px so với thiết kế.
   */
  protected readonly fieldTextClasses = computed(() => {
    const size = this.size();
    return `${FIELD_PADDING_X[size]} ${FIELD_TEXT[size]}`;
  });
  readonly state = input<TimepickerState>('default');
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly errorText = input<string>('');
  readonly id = input<string>('');
  readonly minuteStep = input<number>(1);
  /**
   * Đẩy bảng chọn giờ ra `<body>` thay vì để trong cây DOM của component.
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

  readonly showPresets = input<boolean>(false);
  readonly addonType = input<OlTimepickerAddonType>('none');
  readonly addonText = input<string>('');
  readonly addonIcon = input<string>('');

  private readonly generatedId = `ol-timepicker-${uniqueTimepickerId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  readonly helperId = computed(() => `${this.inputId()}-helper`);
  /**
   * Id của `<label>`, để combobox trỏ vào bằng `aria-labelledby`. Cùng lỗi
   * với `ol-select`: `<label for>` không đặt tên cho `<div role="combobox">`
   * dù id khớp — đo `/timepicker` ra 39 node không tên (BUG-031).
   */
  readonly labelId = computed(() => `${this.inputId()}-label`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  /** Ô combobox (trigger) — nơi trả focus về sau thao tác trong panel (`closeAfterPick`). */
  private readonly combobox = viewChild<ElementRef<HTMLElement>>('combobox');
  /** Cụm ô nhập + addon trái/phải — ô NEO của panel. */
  private readonly triggerGroup = viewChild.required<ElementRef<HTMLElement>>('triggerGroup');
  /** Khung ngoài cùng (nhãn + cụm ô + chữ trợ giúp) — mép trên của nó là mép trên nhãn. */
  private readonly fieldRoot = viewChild.required<ElementRef<HTMLElement>>('fieldRoot');
  private readonly overlayContainer: OlOverlayContainer;
  /** Hàm trả panel về chỗ cũ + hàm ngắt theo dõi vị trí. */
  private detachPanel: (() => void) | null = null;
  private stopTracking: (() => void) | null = null;

  /**
   * Hàm gỡ khỏi ngăn xếp lớp nổi. `null` khi panel đang đóng.
   *
   * Xem `OlOverlayContainer.register`. Trước đây timepicker KHÔNG vào ngăn
   * xếp, đo trên Chrome ở /modal (ví dụ "Lưu xong tự đóng"):
   *   · Escape không làm gì — panel cứ mở;
   *   · modal / dropdown đóng bằng mã gọi `closeAbove()` để đóng lớp mở sau
   *     nó, nhưng timepicker không phải "lớp" nên panel (đã treo ra
   *     `.ol-overlay-container`) ở lại trên màn sau khi modal biến mất;
   *   · bấm ra ngoài khi timepicker mở trong dropdown/modal: trình nghe click
   *     của ngăn xếp không biết nó, nên đóng nhầm lớp hoặc đóng cả hai.
   * Cùng cách với `ol-datepicker`.
   */
  private releaseLayer: (() => void) | null = null;

  /**
   * `true` trong khoảnh khắc giữa lúc ngăn xếp hỏi `ownsTarget()` ra "ngoài"
   * và lúc nó gọi `closeFromLayer()` — tức lần đóng này là do BẤM RA NGOÀI.
   * Xem `closeFromLayer`.
   */
  private closingFromOutsideClick = false;

  readonly isOpen = signal<boolean>(false);
  readonly selectedHour = signal<number>(0);
  readonly selectedMinute = signal<number>(0);
  readonly selectedPeriod = signal<'AM' | 'PM'>('AM');

  readonly presetTimes = [
    '08:00',
    '08:30',
    '09:00',
    '09:30',
    '10:00',
    '10:30',
    '11:00',
    '11:30',
    '13:30',
    '14:00',
    '14:30',
    '15:00',
    '15:30',
    '16:00',
    '16:30',
    '17:00',
    '19:00',
    '19:30',
    '20:00',
    '20:30',
  ];

  readonly hours24 = Array.from({ length: 24 }, (_, i) => i);
  readonly hours12 = Array.from({ length: 12 }, (_, i) => (i === 0 ? 12 : i));
  readonly minutes = Array.from({ length: 60 }, (_, i) => i);

  /**
   * Trỏ tới `ol-scroll-area` chứ không tới `<div>` nữa: hai cột giờ/phút trước
   * đây lặp nguyên chuỗi `[scrollbar-width:none] [&::-webkit-scrollbar]:hidden`.
   * Phần tử cuộn thật lấy qua `viewportElement`.
   */
  readonly hourAreaRef = viewChild<OlScrollArea>('hourArea');
  readonly minuteAreaRef = viewChild<OlScrollArea>('minuteArea');

  // Outputs for multiple data formats
  readonly timeChange = output<string>();
  readonly timestampChange = output<number | null>();
  readonly isoChange = output<string | null>();
  readonly timeObjectChange = output<TimeObject | null>();
  readonly cancelPicker = output<void>();

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  private emitAllChanges(formatted: string): void {
    this.timeChange.emit(formatted);
    if (!formatted) {
      this.timestampChange.emit(null);
      this.isoChange.emit(null);
      this.timeObjectChange.emit(null);
      return;
    }

    const now = new Date();
    let hour24 = this.selectedHour();
    if (this.format() === '12h') {
      if (this.selectedPeriod() === 'PM' && hour24 < 12) hour24 += 12;
      if (this.selectedPeriod() === 'AM' && hour24 === 12) hour24 = 0;
    }
    const targetDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hour24,
      this.selectedMinute(),
      0,
      0,
    );

    this.timestampChange.emit(targetDate.getTime());
    this.isoChange.emit(targetDate.toISOString());
    this.timeObjectChange.emit({
      hour: this.selectedHour(),
      minute: this.selectedMinute(),
      period: this.format() === '12h' ? this.selectedPeriod() : undefined,
      formatted,
    });
  }

  constructor(private readonly elementRef: ElementRef) {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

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

      /**
       * Vào ngăn xếp lớp nổi khi mở. Đăng ký ở đây chứ không trong
       * `toggleDropdown` để mọi đường mở đều đi qua — kể cả Enter/Space.
       *
       * Truyền `contains` để ngăn xếp lo luôn phần bấm ra ngoài: chỉ lớp TRÊN
       * CÙNG đóng mỗi cú bấm, và lan truyền bị chặn khi còn lớp bên dưới — nên
       * timepicker trong dropdown/modal không kéo lớp cha đóng theo.
       */
      this.releaseLayer ??= this.overlayContainer.register(
        () => this.closeFromLayer(),
        (target) => this.ownsTarget(target),
      );

      // `appendTo="body"` chỉ đổi CHỖ TREO, không đổi cách định vị.
      if (raBody && !this.detachPanel) {
        this.detachPanel = this.overlayContainer.attach(el);
      }
      /**
       * MỘT bộ định vị cho mọi trường hợp, không riêng `appendTo="body"`.
       *
       * Bản trước thoát sớm ở nhánh `!raBody` nên ca MẶC ĐỊNH (phổ biến nhất)
       * rơi về CSS `absolute top-full` thuần: luôn đổ xuống dưới, không biết
       * đáy màn ở đâu. Đo /select ở 500×780 với ô neo sát đáy — **5/6 panel
       * tràn khỏi màn**, vượt 73–253px, không cái nào lật lên.
       *
       * Neo vào CỤM Ô (addon + ô có viền), không vào host. Host chứa cả nhãn
       * (trên hoặc bên trái) và chữ trợ giúp/lỗi, và bị kéo cao khi nằm trong
       * hàng flex/grid `stretch` — neo vào host thì panel rơi xuống dưới chữ
       * trợ giúp, cách ô một khoảng trống, hoặc lệch sang mép nhãn trái
       * (BUG-039). Lấy cả cụm chứ không riêng ô có viền để panel vẫn bắt đầu
       * ở mép addon trái như trước.
       *
       * `topEdgeEl` = khung ngoài: khi lật lên, panel nằm TRÊN nhãn `top`
       * thay vì đè lên nó. Không dùng host — host có thể bị nơi dùng đặt lại
       * bố cục; khung ngoài luôn bắt đầu ở mép trên nhãn.
       */
      if (!this.stopTracking) {
        this.stopTracking = trackOverlayPosition(this.triggerGroup().nativeElement, el, {
          offset: 6,
          topEdgeEl: this.fieldRoot().nativeElement,
        });
      }
    });
  }

  /** Ngắt theo dõi vị trí, trả panel về chỗ cũ và rời ngăn xếp. Gọi được nhiều lần. */
  private detachPanelNow(): void {
    if (this.stopTracking) {
      this.stopTracking();
      this.stopTracking = null;
    }
    if (this.detachPanel) {
      this.detachPanel();
      this.detachPanel = null;
    }
    // Rời ngăn xếp lớp nổi. Gọi được nhiều lần — hàm gỡ tự chặn lần thứ hai.
    this.releaseLayer?.();
    this.releaseLayer = null;
    this.closingFromOutsideClick = false;
  }

  /**
   * Phần tử được bấm có thuộc timepicker này không — ngăn xếp
   * `OlOverlayContainer` gọi để biết một cú click là "trong" hay "ngoài".
   *
   * Thay cho `@HostListener('document:click')` cũ (`onDocumentClick`): giữ cả
   * hai thì timepicker trong dropdown/modal vẫn tự đóng theo đường riêng, đúng
   * lỗi ngăn xếp sinh ra để chữa. `ol-datepicker` cũng đã bỏ trình nghe riêng.
   *
   * Phải kiểm CẢ PANEL, không chỉ host: với `appendTo="body"` panel đã bị
   * `overlayContainer.attach()` chuyển ra `.ol-overlay-container` — không còn
   * là con của host. Đo trên trình duyệt: bấm vào panel treo ngoài thì
   * `host.contains(target)` ra **false**, nên click vào chính panel bị coi là
   * click ra ngoài và panel tự đóng.
   *
   * Đọc `event.target` là đủ: trình nghe của ngăn xếp chạy ở pha CAPTURE trên
   * `document`, TRƯỚC mọi trình nghe ở pha target — nút vừa bấm chưa kịp bị
   * `@if` gỡ khỏi panel.
   *
   * Trả "ngoài" thì ngăn xếp gọi `close()` của lớp NGAY SAU ĐÓ, đồng bộ (xem
   * `ensureClickListener`) — nên ghi lại cờ ở đây để `closeFromLayer` biết lần
   * đóng này là bấm ra ngoài chứ không phải Escape hay `closeAbove()`.
   */
  private ownsTarget(target: EventTarget | null): boolean {
    const host = this.elementRef.nativeElement as HTMLElement;
    const panelEl = this.panel()?.nativeElement;
    const inside =
      target instanceof Node && (host.contains(target) || (!!panelEl && panelEl.contains(target)));
    this.closingFromOutsideClick = !inside;
    return inside;
  }

  /**
   * Ngăn xếp yêu cầu đóng — Escape, bấm ra ngoài, hoặc lớp cha đóng bằng mã
   * (`closeAbove()` của modal/dropdown/popover).
   *
   * Không đi qua `closeAfterPick`: bấm ra ngoài thì focus đã ở đúng chỗ người
   * dùng muốn, kéo về combobox là cướp focus. Cũng như `ol-datepicker` /
   * `ol-select`, Escape KHÔNG trả focus về combobox — trừ MỘT ca: focus đang
   * nằm TRONG panel (Tab vào ô giờ rồi nhấn Escape). Panel sắp bị `@if` gỡ, để
   * yên thì focus rơi về `<body>` và trong `ol-modal` là thoát khỏi bẫy focus —
   * nên kéo về combobox, đúng mẫu combobox của WAI-ARIA.
   *
   * Bấm ra ngoài thì KHÔNG BAO GIỜ kéo focus, kể cả khi focus còn trong panel
   * (vùng bấm chặn `mousedown` nên trình duyệt không dời focus) — nhận ra nhờ
   * cờ `closingFromOutsideClick` do `ownsTarget()` đặt ngay trước đó.
   *
   * Chỉ xét panel, không dùng `isFocusLost()`: focus ở `<body>` hay ở nút "×"
   * thì Escape không gỡ gì cả, không có gì để chữa.
   */
  private closeFromLayer(): void {
    const fromOutsideClick = this.closingFromOutsideClick;
    this.closingFromOutsideClick = false;
    if (!this.isOpen()) return;
    const host = this.elementRef.nativeElement as HTMLElement;
    const active = host.ownerDocument?.activeElement ?? null;
    const panelEl = this.panel()?.nativeElement;
    const focusInPanel = !!active && !!panelEl && panelEl.contains(active);
    this.isOpen.set(false);
    if (focusInPanel && !fromOutsideClick) this.combobox()?.nativeElement.focus();
  }

  /**
   * Đóng panel khi component bị huỷ.
   *
   * Bắt buộc với `appendTo="body"`: panel treo ở `.ol-overlay-container`, nên
   * Angular xoá cây DOM của component mà panel VẪN Ở LẠI, và lớp của nó vẫn
   * nằm trong ngăn xếp — Escape sau đó gọi `close()` của một component đã
   * chết.
   *
   * Gọi THẲNG `detachPanelNow()`, không trông vào `effect`: Angular DỪNG mọi
   * effect của component ngay khi huỷ, đặt `isOpen = false` thì effect không
   * bao giờ chạy để dọn. Cùng lý do với `ol-datepicker`.
   */
  ngOnDestroy(): void {
    this.isOpen.set(false);
    this.detachPanelNow();
  }

  toggleDropdown(): void {
    if (this.disabled() || this.readonly()) return;
    const nextState = !this.isOpen();
    if (nextState) {
      this.parseCurrentValue();
      this.scrollToSelected();
    }
    this.isOpen.set(nextState);
  }

  private scrollToSelected(): void {
    setTimeout(() => {
      const hourContainer = this.hourAreaRef()?.viewportElement;
      if (hourContainer) {
        const activeBtn = hourContainer.querySelector('button.bg-brand') as HTMLElement;
        if (activeBtn) {
          hourContainer.scrollTop =
            activeBtn.offsetTop -
            hourContainer.offsetTop -
            hourContainer.clientHeight / 2 +
            activeBtn.clientHeight / 2;
        }
      }
      const minuteContainer = this.minuteAreaRef()?.viewportElement;
      if (minuteContainer) {
        const activeBtn = minuteContainer.querySelector('button.bg-brand') as HTMLElement;
        if (activeBtn) {
          minuteContainer.scrollTop =
            activeBtn.offsetTop -
            minuteContainer.offsetTop -
            minuteContainer.clientHeight / 2 +
            activeBtn.clientHeight / 2;
        }
      }
    }, 50);
  }

  private parseCurrentValue(): void {
    const val = this.value() || '';
    if (!val) {
      const now = new Date();
      if (this.format() === '12h') {
        let h = now.getHours();
        const p = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        this.selectedHour.set(h);
        this.selectedPeriod.set(p);
      } else {
        this.selectedHour.set(now.getHours());
      }
      this.selectedMinute.set(now.getMinutes());
      return;
    }

    if (this.format() === '12h') {
      const parts = val.split(' ');
      const timeParts = parts[0]?.split(':') || ['12', '00'];
      this.selectedHour.set(parseInt(timeParts[0] || '12', 10));
      this.selectedMinute.set(parseInt(timeParts[1] || '00', 10));
      this.selectedPeriod.set((parts[1] as 'AM' | 'PM') || 'AM');
    } else {
      const parts = val.split(':');
      this.selectedHour.set(parseInt(parts[0] || '0', 10));
      this.selectedMinute.set(parseInt(parts[1] || '0', 10));
    }
  }

  selectHour(h: number): void {
    this.selectedHour.set(h);
    this.updateFormattedValue();
  }

  selectMinute(m: number): void {
    this.selectedMinute.set(m);
    this.updateFormattedValue();
  }

  selectPeriod(p: 'AM' | 'PM'): void {
    this.selectedPeriod.set(p);
    this.updateFormattedValue();
  }

  selectPreset(time: string): void {
    this.value.set(time);
    this.onChange(time);
    this.emitAllChanges(time);
    this.onTouched();
    this.closeAfterPick();
  }

  /**
   * Nút "×" nằm TRONG combobox và chỉ hiện khi có giờ. Bấm chuột thì nút nhận
   * focus, xoá xong `@if` gỡ nút khỏi DOM và focus rơi về `<body>` — cùng lỗi
   * với panel (xem `closeAfterPick`). Nên cũng trả focus về combobox, cùng luật.
   */
  clear(event: MouseEvent): void {
    event.stopPropagation();
    const focusLost = this.isFocusLost();
    this.value.set('');
    this.onChange('');
    this.emitAllChanges('');
    this.onTouched();
    if (focusLost) this.combobox()?.nativeElement.focus();
  }

  apply(): void {
    this.updateFormattedValue();
    this.closeAfterPick();
  }

  cancel(): void {
    this.cancelPicker.emit();
    this.closeAfterPick();
  }

  /**
   * Đóng panel SAU MỘT THAO TÁC TRONG PANEL (mốc giờ nhanh, "Áp dụng", "Hủy")
   * và trả focus về combobox nếu focus đang lạc.
   *
   * Vì sao cần: mọi ô trong panel là `<button>` thật, nên nhấn chuột là trình
   * duyệt dời focus vào nút đó — nằm trong panel. Đóng panel thì `@if` gỡ
   * panel khỏi DOM và focus rơi về `<body>`. Tab kế tiếp chạy từ đầu trang:
   * trong `ol-modal` là focus THOÁT khỏi bẫy focus, ngoài modal là mất luôn
   * chỗ người dùng đang đứng. Panel treo ở `<body>` (`appendTo="body"`) hay
   * nằm trong host (`appendTo=null`) đều bị như nhau.
   *
   * Phải đọc `activeElement` TRƯỚC khi đóng — đóng xong panel bị gỡ, không
   * còn biết focus từng ở trong panel hay không. Cùng luật với
   * `closeAfterPick` của `ol-select` và `ol-datepicker`.
   *
   * Chỉ chạy ở nhánh thao tác trong panel — KHÔNG dùng cho đường đóng của
   * ngăn xếp (`closeFromLayer`): đóng vì bấm ra ngoài thì focus đã đi đúng chỗ
   * người dùng muốn, kéo về combobox là cướp focus.
   *
   * Không dùng `mousedown.preventDefault` trên nút trong panel: chặn thế thì
   * nút không bao giờ nhận focus khi bấm chuột, còn cách này không đụng tới
   * việc dùng bàn phím trong panel.
   */
  private closeAfterPick(): void {
    const focusLost = this.isFocusLost();
    this.isOpen.set(false);
    if (focusLost) this.combobox()?.nativeElement.focus();
  }

  /**
   * Focus có đang "lạc" không — tức sắp rơi về `<body>` khi panel / nút xoá
   * bị gỡ: không có, đang ở `<body>`, trong panel, hoặc trong host nhưng
   * không phải chính combobox. Focus đang ở sẵn combobox thì để yên.
   */
  private isFocusLost(): boolean {
    const host = this.elementRef.nativeElement as HTMLElement;
    const ownerDocument = host.ownerDocument;
    const active = ownerDocument?.activeElement ?? null;
    const comboEl = this.combobox()?.nativeElement;
    const panelEl = this.panel()?.nativeElement;
    return (
      !active ||
      active === ownerDocument.body ||
      (!!panelEl && panelEl.contains(active)) ||
      // Trong host nhưng không phải combobox — gồm nút "×" và cả panel khi `appendTo=null`.
      (active !== comboEl && host.contains(active))
    );
  }

  private updateFormattedValue(): void {
    const h = this.pad(this.selectedHour());
    const m = this.pad(this.selectedMinute());
    let formatted = '';
    if (this.format() === '12h') {
      formatted = `${h}:${m} ${this.selectedPeriod()}`;
    } else {
      formatted = `${h}:${m}`;
    }
    this.value.set(formatted);
    this.onChange(formatted);
    this.emitAllChanges(formatted);
    this.onTouched();
  }

  pad(num: number): string {
    return num < 10 ? `0${num}` : `${num}`;
  }

  // CVA methods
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
