import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  DestroyRef,
  ElementRef,
  HostListener,
  TemplateRef,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  OlFieldFrame,
  OlFieldLabel,
  type FloatingVariant,
  FIELD_ICON_RESERVE_END,
  FIELD_PADDING_END,
  FIELD_PADDING_START,
  multiValuePadY,
  FIELD_PADDING_X,
  FIELD_TEXT,
  type FieldSize,
  fieldLabelLayout,
  type LabelPosition,
} from '@edmicro/olkit/forms-shared';
import { OlSpinner } from '@edmicro/olkit/spinner';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlOverlayContainer, trackOverlayPosition } from '@edmicro/olkit/core';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type AutocompleteSize = 'sm' | 'base' | 'lg' | 'xl' | 'md';
export type AutocompleteState = 'default' | 'error' | 'success';

export interface AutocompleteOption {
  label: string;
  value: any;
  subLabel?: string;
  avatar?: string;
  badge?: string;
  group?: string;
  disabled?: boolean;
  [key: string]: any;
}

let uniqueAutocompleteId = 0;

@Component({
  selector: 'ol-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon, OlSpinner, OlFieldFrame, OlFieldLabel],
  templateUrl: './autocomplete.component.html',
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
      useExisting: forwardRef(() => OlAutocomplete),
      multi: true,
    },
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M18 6L6 18M6 6l12 12"/></svg>',
      magnifier:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="m20 20l-3-3"/></svg>',
    }),
  ],
})
export class OlAutocomplete implements ControlValueAccessor {
  readonly value = model<any>(null);
  readonly options = input<any[]>([]);
  readonly label = input<string>('');
  /**
   * Nhãn nổi: `label` nằm TRONG khung (sau icon kính lúp), nổi lên khi focus,
   * đang gõ, mở danh sách hoặc đã chọn. Đa chọn: nổi lên không đẩy thẻ.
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
  /** Có giá trị để nhãn nổi: đã chọn (một hay nhiều) hoặc đang có chữ gõ. */
  protected readonly hasFloatValue = computed(() => {
    const v = this.value() as unknown;
    const chosen = Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== '';
    return chosen || !!this.searchQuery();
  });
  readonly placeholder = input<string>('Tìm kiếm hoặc chọn...');
  readonly labelKey = input<string>('label');
  readonly valueKey = input<string>('value');
  readonly multiple = input<boolean>(false);
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly size = input<AutocompleteSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed<FieldSize>(() => {
    const size = this.size();
    // `md` là BÍ DANH của `base` — gập ở đây để kiểu trả về đúng `FieldSize`,
    // nhờ vậy tra bảng chuẩn không cần ép kiểu.
    return size === 'md' ? 'base' : size;
  });

  /**
   * Đệm ngang theo BẢNG CHUẨN họ form. Chỉ dùng khi KHÔNG `multiple` —
   * chế độ nhiều thẻ dùng `boxPaddingClass`.
   *
   * Ba lỗi cũ gộp làm một chỗ này (đo /autocomplete 2026-09-24):
   *   sm    `[class.px-2.5]` -> Angular CẮT ở dấu chấm, render `px-2` = 8px
   *         thay vì 10px. Đây là lý do phải gom vào chuỗi, không bind lẻ.
   *   base  dùng chung `px-3.5` với `lg` = 14px, bảng chuẩn quy định 12px.
   *   xl    có `px-4` nhưng nằm ở `[class.px-4]` rời, dễ lệch khỏi ba cỡ kia.
   */
  protected readonly fieldPaddingClass = computed(() => FIELD_PADDING_X[this.resolvedSize()]);

  /**
   * Đệm khung. Chọn nhiều: icon kính lúp vẫn là phần tử đầu nên lề đầu theo
   * cỡ như ô đơn (bản cũ `ps-1.5` để icon cách mép 6px, ô đơn 12px — hai ô
   * cạnh nhau lệch nhau rõ). Lề cuối chừa chỗ cụm nút absolute: lề cỡ + icon
   * 16px + `FIELD_ICON_GAP` 8px.
   */
  protected readonly boxPaddingClass = computed(() => {
    const size = this.resolvedSize();
    return this.multiple()
      ? `${FIELD_PADDING_START[size]} ${FIELD_ICON_RESERVE_END[size]} ${multiValuePadY(this.chipsUnderLabel(), size)}`
      : FIELD_PADDING_X[size];
  });
  /** Chỉ chip mới cần tránh nhãn nổi — chưa có chip thì placeholder phải đúng tâm như đơn chọn. */
  private readonly chipsUnderLabel = computed(
    () => this.floatingLabel() && this.floatingVariant() === 'outlined' && this.hasChips(),
  );

  /**
   * Cụm nút cuối (xoá / chevron / spinner). Rộng icon 16px + `ps-0.5` để chữ
   * ↔ icon đúng 8px (`gap-1.5` của khung + 2px) — bản cũ `w-7` ra 18px.
   * `justify-end`: spinner 12px vẫn neo mép phải như icon.
   */
  protected readonly controlClass = computed(() =>
    this.multiple()
      ? `absolute inset-y-0 inset-e-0 flex items-center ${FIELD_PADDING_END[this.resolvedSize()]}`
      : 'ms-auto flex w-4.5 shrink-0 items-center justify-end ps-0.5',
  );

  /**
   * Đã có thẻ (chọn nhiều): khi KHÔNG gõ, ô gõ co về 0 (`min-w-0`, vẫn
   * `flex-1`) nên luôn ở cùng dòng chip cuối — không đẻ ra một dòng trống.
   * Focus để gõ thì mới cần chỗ (`focus:min-w-16`), lúc đó xuống dòng là đúng.
   * Đo 2026-09-29: dòng chip cuối còn 43px, `min-w-12` (48px) vẫn rớt.
   */
  protected readonly hasChips = computed(() => {
    const v = this.value() as unknown;
    return this.multiple() && Array.isArray(v) && v.length > 0;
  });

  /**
   * Cỡ chữ theo BẢNG CHUẨN. Trước đây `[class.text-base]` chỉ khai cho `lg`,
   * `xl` không có nhánh nào nên rơi về 16px MẶC ĐỊNH của trình duyệt — trùng
   * giá trị đúng một cách tình cờ, hỏng ngay khi cỡ gốc đổi.
   */
  protected readonly fieldTextClass = computed(() => FIELD_TEXT[this.resolvedSize()]);
  readonly state = input<AutocompleteState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly errorText = input<string>('');
  readonly id = input<string>('');
  readonly allowCreate = input<boolean>(false);
  readonly emptyText = input<string>('Không tìm thấy kết quả phù hợp');
  /**
   * Đẩy danh sách gợi ý ra `<body>` thay vì để trong cây DOM của component.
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
  /**
   * Lớp Tailwind cho panel thả xuống.
   *
   * Cùng tên và cùng ý nghĩa với `menuClass` của `ol-dropdown`.
   *
   * Chỉ có tác dụng khi `matchTriggerWidth` TẮT: bề rộng panel được đặt bằng
   * `style.width` inline, mà style inline thắng mọi lớp Tailwind.
   */
  readonly menuClass = input<string>('');

  /**
   * Panel rộng đúng bằng ô neo hay không. Mặc định **bật** — giữ hành vi cũ.
   *
   * Tắt khi nội dung cần rộng hơn ô: nhãn dài, hai cột, hoặc nội dung tuỳ
   * biến truyền qua `ng-template`. Lúc đó `menuClass` mới có chỗ tác dụng.
   *
   * ```html
   * <ol-select [matchTriggerWidth]="false" menuClass="w-96" … />
   * ```
   */
  readonly matchTriggerWidth = input<boolean>(true);

  readonly groupBy = input<string>('');

  /**
   * LỌC TỪ XA. Bật lên thì component NGỪNG tự lọc `options` — nó chỉ phát
   * `search` và hiển thị đúng những gì nơi gọi truyền lại vào `options`.
   *
   * Học cấu trúc `typeahead` của `ng-select` nhưng không mượn mã: ng-select
   * nhận một `Subject` để nơi gọi tự nối toán tử RxJS. Ở đây dùng `output` +
   * `minTermLength` + `debounceMs` để nơi gọi chỉ cần một hàm bắt sự kiện,
   * không phải biết RxJS — hợp với lối signal của olkit.
   */
  readonly remoteSearch = input<boolean>(false);

  /** Số ký tự tối thiểu mới phát `search`. Dưới mức này danh sách để trống. */
  readonly minTermLength = input<number>(0);

  /** Chờ ngừng gõ bao lâu (ms) mới phát `search`. 0 = phát ngay mỗi phím. */
  readonly debounceMs = input<number>(300);

  /** Chữ hiện khi `remoteSearch` đang chờ đủ `minTermLength`. */
  readonly typeToSearchText = input<string>('Gõ để tìm kiếm...');

  readonly createOption = output<string>();

  /**
   * Bảy sự kiện dưới đây trước nay KHÔNG có — nơi dùng chỉ bắt được
   * `createOption`, nên không biết lúc nào người dùng mở danh sách, gỡ một thẻ
   * hay xoá trắng. Đối chiếu `ng-select` 24.1.2 (đọc `.d.ts` từ npm): nó có 16
   * output, ở đây lấy 7 cái thật sự dùng tới.
   */
  readonly search = output<string>();
  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly cleared = output<void>();
  readonly added = output<any>();
  readonly removed = output<any>();
  readonly selectionChange = output<any>();

  @ContentChild('optionTemplate') optionTemplate?: TemplateRef<any>;

  private readonly generatedId = `ol-autocomplete-${uniqueAutocompleteId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly listboxId = computed(() => `${this.inputId()}-listbox`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  /** Id của mục đang được đánh dấu — trình đọc màn hình đọc mục này khi
   *  người dùng dùng phím mũi tên (WAI-ARIA combobox pattern). */
  readonly activeOptionId = computed(() => {
    const idx = this.activeIndex();
    return idx >= 0 ? `${this.listboxId()}-option-${idx}` : null;
  });

  optionId(index: number): string {
    return `${this.listboxId()}-option-${index}`;
  }

  readonly searchQuery = signal<string>('');
  readonly isOpen = signal<boolean>(false);
  readonly activeIndex = signal<number>(-1);

  private onChange: (val: any) => void = () => {};
  private onTouched: () => void = () => {};

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  /** Ô có viền chứa ô gõ và chip — ô NEO của panel. */
  private readonly fieldBox = viewChild.required<ElementRef<HTMLElement>>('fieldBox');
  /** Khung ngoài cùng (nhãn + ô + chữ trợ giúp) — mép trên của nó là mép trên nhãn. */
  private readonly fieldRoot = viewChild.required<ElementRef<HTMLElement>>('fieldRoot');
  private readonly overlayContainer: OlOverlayContainer;
  /** Hàm trả panel về chỗ cũ + hàm ngắt theo dõi vị trí. */
  private detachPanel: (() => void) | null = null;
  /** Hàm gỡ khỏi ngăn xếp Escape. `null` khi panel đang đóng. */
  private releaseEscape: (() => void) | null = null;
  private stopTracking: (() => void) | null = null;

  private readonly destroyRef: DestroyRef;

  /** Trạng thái mở ở lượt chạy trước — để `effect` chỉ phát khi ĐỔI. */
  private wasOpen = false;

  /** Hẹn giờ gỡ nảy cho `search`. */
  private hengio: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly elementRef: ElementRef) {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.overlayContainer = inject(OlOverlayContainer);

    this.destroyRef = inject(DestroyRef);
    /**
     * Phát `opened`/`closed` từ MỘT chỗ. `isOpen` được `set()` ở sáu nơi rải
     * rác (focus, gõ, chọn, Escape, tạo mới, bấm ra ngoài) — gọi `emit` tại
     * từng nơi thì chắc chắn sót, và lượt sau ai thêm nhánh thứ bảy cũng sót
     * tiếp. `effect` đọc tín hiệu nên bắt được mọi đường.
     *
     * Chốt `wasOpen` để không phát lại khi `set()` cùng giá trị.
     */
    effect(() => {
      const open = this.isOpen();
      if (open === this.wasOpen) return;
      this.wasOpen = open;
      if (open) this.opened.emit();
      else this.closed.emit();
    });

    /**
     * Chữ trong ô đi theo `[value]`, không chỉ theo `writeValue()`. Không ghi đè
     * lúc danh sách mở: khi đó ô đang giữ chữ người dùng gõ để tìm.
     */
    let shownValue: unknown = null;
    effect(() => {
      const value = this.value();
      const label =
        this.multiple() || value === null || value === undefined
          ? null
          : this.getDisplayLabelForValue(value);
      untracked(() => {
        if (this.multiple() || this.isOpen()) return;
        if (label !== null) this.searchQuery.set(label);
        else if (shownValue !== null) this.searchQuery.set('');
        shownValue = value ?? null;
      });
    });

    /**
     * Chuyển panel ra `<body>` khi mở, trả về chỗ cũ khi đóng.
     *
     * Dùng `effect` chứ không gọi trong `onInputFocus()`: panel chỉ tồn tại
     * khi `@if (isOpen())` đã dựng xong, mà `viewChild` cập nhật SAU khi
     * `isOpen` đổi — đọc `panel()` ngay lúc mở sẽ ra `undefined`.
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
       * Vào ngăn xếp Escape.
       *
       * Phím Escape của chính ô nhập (`onKeydown`) chỉ chạy khi ô ĐANG CÓ
       * FOCUS. Panel mở mà focus nằm trong panel thì phím không tới được ô, và
       * lớp dưới (modal) bắt trước — đo trên `/select`: Escape đóng modal còn
       * panel ở nguyên.
       */
      this.releaseEscape ??= this.overlayContainer.register(() => this.isOpen.set(false));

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
       * Neo vào Ô CÓ VIỀN, không vào host. Host chứa cả nhãn (trên hoặc bên
       * trái) và chữ trợ giúp/lỗi, và bị kéo cao khi nằm trong hàng flex/grid
       * `stretch` — neo vào host thì panel rơi xuống dưới chữ trợ giúp, cách
       * ô một khoảng trống, hoặc lệch sang mép nhãn trái (BUG-039).
       *
       * `topEdgeEl` = khung ngoài: khi lật lên, panel nằm TRÊN nhãn `top` /
       * hàng nhãn nổi thay vì đè lên chúng. Không dùng host — host có thể bị
       * nơi dùng đặt lại bố cục; khung ngoài luôn bắt đầu ở mép trên nhãn.
       */
      if (!this.stopTracking) {
        this.stopTracking = trackOverlayPosition(this.fieldBox().nativeElement, el, {
          offset: 4,
          matchWidth: this.matchTriggerWidth(),
          topEdgeEl: this.fieldRoot().nativeElement,
        });
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.hengio) clearTimeout(this.hengio);
      this.detachPanelNow();
    });
  }

  /** Ngắt theo dõi vị trí và trả panel về chỗ cũ. Gọi được nhiều lần. */
  private detachPanelNow(): void {
    if (this.stopTracking) {
      this.stopTracking();
      this.stopTracking = null;
    }
    if (this.detachPanel) {
      this.detachPanel();
      this.detachPanel = null;
    }
    // Rời ngăn xếp Escape. Gọi được nhiều lần — hàm gỡ tự chặn lần thứ hai.
    this.releaseEscape?.();
    this.releaseEscape = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    /**
     * Phải kiểm CẢ PANEL, không chỉ host.
     *
     * Với `appendTo="body"` panel đã bị `overlayContainer.attach()` chuyển ra
     * `.ol-overlay-container` — không còn là con của host. Đo trên trình duyệt
     * với đối chứng dương: bấm vào panel treo ngoài thì
     * `path.includes(host)` ra **false** và `host.contains(target)` cũng
     * **false**, nên click vào chính panel bị coi là click ra ngoài và panel
     * tự đóng. Bấm vào phần tử trong host vẫn ra true (đối chứng).
     */
    const path = event.composedPath();
    const panelEl = this.panel()?.nativeElement;
    const clickedInside =
      path.includes(this.elementRef.nativeElement) || (!!panelEl && path.includes(panelEl));
    if (!clickedInside) {
      this.isOpen.set(false);
    }
  }

  /**
   * Chưa gõ đủ `minTermLength` ở chế độ từ xa — template hiện
   * `typeToSearchText` thay vì `emptyText`. Hai thông báo khác nghĩa hẳn nhau:
   * "gõ thêm đi" không phải "không tìm thấy".
   */
  readonly waitingForTerm = computed(() => {
    if (!this.remoteSearch()) return false;
    const queryLength = (this.searchQuery() ?? '').trim().length;
    return queryLength < this.safeMinTerm();
  });

  /**
   * `minTermLength` đã lọc sạch. `[minTermLength]="undefined"` (bind vào một
   * khoá state chưa có) đè mất giá trị mặc định, và `x < undefined` là `NaN`
   * — luôn `false`, nên chế độ chờ không bao giờ bật. Cùng lớp lỗi BUG-009.
   */
  private readonly safeMinTerm = computed(() => {
    const n = Math.floor(Number(this.minTermLength()));
    return Number.isFinite(n) && n > 0 ? n : 0;
  });

  /** `debounceMs` đã lọc sạch — xem lý do ở `safeMinTerm`. */
  private readonly safeDebounce = computed(() => {
    const n = Math.floor(Number(this.debounceMs()));
    return Number.isFinite(n) && n > 0 ? n : 0;
  });

  // Filtered options based on search query
  readonly filteredOptions = computed(() => {
    const list = this.options() || [];

    // LỌC TỪ XA: nơi gọi đã lọc rồi, lọc lại ở đây là cắt mất kết quả hợp lệ.
    // Ví dụ tìm theo mã học sinh mà nhãn hiện tên — lọc phía client sẽ bỏ hết.
    if (this.remoteSearch()) {
      return this.waitingForTerm() ? [] : list;
    }

    const query = this.searchQuery().trim().toLowerCase();
    if (!query) return list;

    return list.filter((item) => {
      const text = this.getItemLabel(item).toLowerCase();
      const sub = (item?.subLabel || '').toLowerCase();
      return text.includes(query) || sub.includes(query);
    });
  });

  /**
   * Gom gợi ý thành nhóm theo khoá `groupBy`, cùng lối với `labelKey`/`valueKey`
   * — giá trị của khoá ấy là tên nhóm.
   *
   * Nhóm giữ đúng THỨ TỰ XUẤT HIỆN đầu tiên trong `options`, không tự sắp xếp:
   * nơi gọi đã sắp rồi thì sắp lại là phá ý định của họ.
   *
   * Không đặt `groupBy` thì trả về đúng một nhóm tên rỗng, để template chỉ có
   * một đường render thay vì hai nhánh song song.
   */
  readonly groupedOptions = computed<{ name: string; items: any[] }[]>(() => {
    const list = this.filteredOptions();
    const groupKey = this.groupBy();
    if (!groupKey) return [{ name: '', items: list }];

    const groups = new Map<string, any[]>();
    for (const item of list) {
      const name = `${item?.[groupKey] ?? ''}`;
      const existing = groups.get(name);
      if (existing) existing.push(item);
      else groups.set(name, [item]);
    }
    return [...groups].map(([name, items]) => ({ name, items }));
  });

  /**
   * Tên nhóm cần chèn TRƯỚC phần tử ở chỉ số `idx`, hoặc `null` nếu không.
   *
   * Template giữ vòng lặp PHẲNG rồi chèn tiêu đề, không lồng hai `@for` theo
   * nhóm: `activeIndex()` và `optionId(idx)` đều đánh theo chỉ số phẳng, lồng
   * vào thì `$index` reset mỗi nhóm và điều hướng bàn phím sai hết.
   */
  groupNameAt(idx: number): string | null {
    const groupKey = this.groupBy();
    if (!groupKey) return null;
    const list = this.filteredOptions();
    const name = `${list[idx]?.[groupKey] ?? ''}`;
    if (!name) return null;
    const prev = idx > 0 ? `${list[idx - 1]?.[groupKey] ?? ''}` : null;
    return name === prev ? null : name;
  }

  getItemLabel(item: any): string {
    if (!item) return '';
    if (typeof item === 'string' || typeof item === 'number') return `${item}`;
    return item[this.labelKey()] || item.label || item.name || item.title || JSON.stringify(item);
  }

  getItemValue(item: any): any {
    if (!item) return null;
    if (typeof item === 'string' || typeof item === 'number') return item;
    return this.valueKey() && item[this.valueKey()] !== undefined ? item[this.valueKey()] : item;
  }

  isSelected(item: any): boolean {
    const val = this.value();
    const itemVal = this.getItemValue(item);
    if (this.multiple()) {
      if (!Array.isArray(val)) return false;
      return val.some((v) => this.areValuesEqual(v, itemVal));
    }
    return this.areValuesEqual(val, itemVal);
  }

  private areValuesEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (!a || !b) return false;
    if (typeof a === 'object' && typeof b === 'object') {
      const k = this.valueKey();
      if (k && a[k] !== undefined && b[k] !== undefined) return a[k] === b[k];
      return JSON.stringify(a) === JSON.stringify(b);
    }
    return false;
  }

  onInputFocus(): void {
    if (this.disabled() || this.readonly()) return;
    this.isOpen.set(true);
  }

  onSearchChange(val: string): void {
    this.searchQuery.set(val);
    this.isOpen.set(true);
    this.activeIndex.set(0);
    this.emitSearch(val);
  }

  /**
   * Phát `search` có GỠ NẢY. Gõ "nguyễn văn a" là 12 phím — không gỡ nảy thì
   * 12 lượt gọi API, mà chỉ lượt cuối có ích.
   *
   * Huỷ hẹn giờ cũ trước khi đặt mới, và huỷ nốt khi component bị huỷ
   * (`destroyRef` ở constructor) — nếu không, gõ xong rồi rời trang thì
   * `emit` chạy trên một component đã chết.
   *
   * Dưới `minTermLength` thì KHÔNG phát: nơi gọi không phải tự kiểm lại.
   */
  private emitSearch(val: string): void {
    if (this.hengio) {
      clearTimeout(this.hengio);
      this.hengio = null;
    }
    const term = (val ?? '').trim();
    if (term.length < this.safeMinTerm()) return;

    const waitMs = this.safeDebounce();
    if (waitMs <= 0) {
      this.search.emit(term);
      return;
    }
    this.hengio = setTimeout(() => {
      this.hengio = null;
      this.search.emit(term);
    }, waitMs);
  }

  selectOption(item: any): void {
    if (item?.disabled) return;
    const itemVal = this.getItemValue(item);

    if (this.multiple()) {
      const current = Array.isArray(this.value()) ? [...this.value()] : [];
      const idx = current.findIndex((v) => this.areValuesEqual(v, itemVal));
      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push(itemVal);
      }
      this.value.set(current);
      this.onChange(current);
      // Bấm lại một mục ĐÃ chọn là GỠ nó — hai sự kiện khác nhau, nơi gọi cần
      // phân biệt (ví dụ ghi nhật ký thao tác).
      if (idx >= 0) this.removed.emit(itemVal);
      else this.added.emit(itemVal);
      this.selectionChange.emit(current);
    } else {
      this.value.set(itemVal);
      this.searchQuery.set(this.getItemLabel(item));
      this.onChange(itemVal);
      this.isOpen.set(false);
      this.added.emit(itemVal);
      this.selectionChange.emit(itemVal);
    }
    this.onTouched();
  }

  removeTag(valToRemove: any, event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    if (this.multiple() && Array.isArray(this.value())) {
      const updated = this.value().filter((v: any) => !this.areValuesEqual(v, valToRemove));
      this.value.set(updated);
      this.onChange(updated);
      this.onTouched();
      this.removed.emit(valToRemove);
      this.selectionChange.emit(updated);
    }
  }

  clearAll(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    const empty = this.multiple() ? [] : null;
    this.value.set(empty);
    this.searchQuery.set('');
    this.onChange(empty);
    this.onTouched();
    this.cleared.emit();
    this.selectionChange.emit(empty);
  }

  onCreateNew(): void {
    const query = this.searchQuery().trim();
    if (query) {
      this.createOption.emit(query);
      this.isOpen.set(false);
    }
  }

  /** Chuột rê tới mục nào thì đánh dấu mục đó, dùng chung một nền với bàn phím. */
  protected highlight(i: number): void {
    if (this.activeIndex() !== i && !this.filteredOptions()[i]?.disabled) this.activeIndex.set(i);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const list = this.filteredOptions();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.isOpen.set(true);
        this.activeIndex.update((i) => (i < list.length - 1 ? i + 1 : 0));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.isOpen.set(true);
        this.activeIndex.update((i) => (i > 0 ? i - 1 : list.length - 1));
        break;
      case 'Enter':
        // ⌘/Ctrl + Enter là phím gửi của biểu mẫu.
        if (event.metaKey || event.ctrlKey) break;
        if (this.isOpen() && this.activeIndex() >= 0 && list[this.activeIndex()]) {
          event.preventDefault();
          this.selectOption(list[this.activeIndex()]);
        }
        break;
      case 'Escape':
        this.isOpen.set(false);
        break;
    }
  }

  getDisplayLabelForValue(val: any): string {
    const found = (this.options() || []).find((opt) =>
      this.areValuesEqual(this.getItemValue(opt), val),
    );
    return found ? this.getItemLabel(found) : `${val}`;
  }

  // CVA Implementation
  writeValue(val: any): void {
    this.value.set(val);
    if (!this.multiple() && val !== null && val !== undefined) {
      this.searchQuery.set(this.getDisplayLabelForValue(val));
    }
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
