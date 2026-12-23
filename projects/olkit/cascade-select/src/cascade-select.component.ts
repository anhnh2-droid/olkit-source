import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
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
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { mynaui_select_multiple, mynaui_select_multiple_solid } from '@edmicro/olkit-icons/mynaui';
import {
  matchesSearch,
  OlOverlayContainer,
  trackOverlayPosition,
  type OlSearchFn,
} from '@edmicro/olkit/core';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import {
  FIELD_MIN_HEIGHT,
  FIELD_PADDING_END,
  FIELD_PADDING_START,
  FIELD_TEXT,
  OlFieldFrame,
  OlFieldLabel,
  multiValuePadY,
  type FieldSize,
  type FloatingVariant,
} from '@edmicro/olkit/forms-shared';

export type CascadeSelectSize = FieldSize;
export type CascadeSelectState = 'default' | 'error' | 'success';
/** Bên nào của ô đang mở danh sách: `parent` (Khối) hay `child` (Lớp). */
export type CascadeSide = 'parent' | 'child';

/**
 * Một mục của danh sách cha hoặc con.
 *
 * Khai RIÊNG ở đây chứ không dùng `SelectOption` của `ol-select`: entry point
 * này không được phụ thuộc `@edmicro/olkit/select` — kéo nó vào là kéo theo cả
 * cuộn ảo, dropdown-state, mục khoá… mà ô này không dùng. Đa chọn (`multiple`)
 * thì tự viết lại phần cần, chép lối `ol-select`.
 *
 * Mục con mang giá trị cha ở trường `parentKey` (mặc định `parent`), ví dụ
 * `{ label: '10A2', value: 102, parent: 10 }`.
 */
export interface CascadeOption {
  label: string;
  value: any;
  disabled?: boolean;
  [key: string]: any;
}

let nextCascadeId = 0;

/** `null`, `undefined` và chuỗi rỗng đều là "chưa chọn" — cùng quy ước với `ol-select`. */
function isEmpty(v: unknown): boolean {
  return v === null || v === undefined || v === '';
}

/**
 * `ol-cascade-select` — MỘT ô có HAI danh sách liên kết: `Khối 10 ⌄ | 10A2 ⌄`.
 *
 * Danh sách cha lọc danh sách con. Giá trị form (CVA) là giá trị CON; giá trị
 * cha đi qua `[(parentValue)]`.
 *
 * KHÔNG bọc hai `ol-select`: hai ô riêng thì hai khung viền, hai vòng focus,
 * hai lớp nổi độc lập — không ra được thiết kế "một ô, một vạch ngăn". Ở đây
 * dựng HAI trigger trong MỘT khung và dùng MỘT panel đổi nội dung theo bên
 * đang mở. Phần hành vi (định vị lớp nổi, bấm ra ngoài, bàn phím, lọc bỏ dấu)
 * chép theo `ol-select` để hai ô cư xử giống nhau.
 */
@Component({
  selector: 'ol-cascade-select',
  standalone: true,
  imports: [OlIcon, OlFieldLabel, OlFieldFrame, OlTooltipDirective],
  templateUrl: './cascade-select.component.html',
  host: {
    class: 'block w-full',
    '(document:click)': 'onDocumentClick($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlCascadeSelect),
      multi: true,
    },
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
      'chevron-down':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m6 9l6 6l6-6"/></svg>',
      // Chép từ `ol-select`. Lưu ý: mặc định `searchIcon` là `'magnifer'` (bộ
      // lõi `@edmicro/olkit-icons`), KHÔNG phải tên đăng ký ở đây — hai bên
      // cùng vẽ icon lõi, giữ tên này chỉ để ai đặt `searchIcon="magnifier"`
      // vẫn ra icon như ở `ol-select`.
      magnifier:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="m20 20l-3-3"/></svg>',
      check:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 6L9 17l-5-5"/></svg>',
      mynaui_select_multiple,
      mynaui_select_multiple_solid,
    }),
  ],
})
export class OlCascadeSelect implements ControlValueAccessor {
  // ── Dữ liệu ──────────────────────────────────────────────────────
  /** Danh sách cha, ví dụ các Khối. */
  readonly parentOptions = input<CascadeOption[]>([]);
  /** TOÀN BỘ mục con (mọi Lớp của mọi Khối) — ô tự lọc theo `parentValue`. */
  readonly options = input<CascadeOption[]>([]);
  /** Trường trên mục con chứa giá trị cha của nó. */
  readonly parentKey = input<string>('parent');
  readonly labelKey = input<string>('label');
  readonly valueKey = input<string>('value');

  /** Giá trị cha. Hai chiều qua `[(parentValue)]`; KHÔNG đi qua form. */
  readonly parentValue = model<any>(null);
  /**
   * Giá trị con — đây là giá trị form (CVA) báo lên. Là MẢNG giá trị con
   * (`[]` khi chưa chọn gì) khi bật `multiple` HOẶC `multipleToggle` — xem
   * `arrayValue`.
   */
  readonly value = model<any>(null);
  /**
   * Chọn NHIỀU mục con. Chỉ áp cho bên CON: danh sách con được lọc theo MỘT
   * cha, nên cho chọn nhiều cha thì danh sách con không biết lọc theo ai.
   *
   * Bật thì `value` / giá trị form là mảng, mỗi lựa chọn là một chip, bấm một
   * mục là bật/tắt nó và panel GIỮ MỞ để chọn tiếp — cùng lối đa chọn của
   * `ol-select`.
   *
   * Hai chiều qua `[(multiple)]`: công tắc `multipleToggle` trong trigger con
   * đổi được nó. Có `multipleToggle` thì giá trị LUÔN là mảng ở cả hai chế độ,
   * lật `multiple` không đổi kiểu giá trị. Không có công tắc mà tự đổi
   * `[multiple]` bằng mã thì phải tự ghi giá trị đúng kiểu.
   */
  readonly multiple = model<boolean>(false);
  /**
   * Hiện công tắc "Chọn nhiều" trong trigger CON, ngay trước ô ✕ / ⌄.
   *
   * Bật thì giá trị con / giá trị form LUÔN là mảng, kể cả khi đang đơn chọn —
   * kiểu giá trị không đổi khi người dùng lật công tắc. Đơn chọn: mảng tối đa
   * MỘT phần tử — chọn ghi `[v]`, xoá hay đổi cha ghi `[]`.
   */
  readonly multipleToggle = input<boolean>(false);
  /** Tên đọc (`aria-label`) của công tắc — công tắc không có nhãn chữ. */
  readonly multipleToggleText = input<string>('Chọn nhiều');
  readonly multipleToggleTooltip = input<string>('Bật để chọn nhiều mục cùng lúc');

  // ── Khung ô ──────────────────────────────────────────────────────
  readonly label = input<string>('');
  readonly required = input<boolean>(false);
  readonly helperText = input<string>('');
  /** Tên truy cập của cả ô khi không có `label`; cũng là tên của trigger con. */
  readonly ariaLabel = input<string>('');
  /**
   * Tên truy cập của trigger CHA (ví dụ `'Khối'`). Bỏ trống thì suy từ
   * `label`/`ariaLabel`: "Lớp (cấp trên)".
   *
   * Cần riêng vì hai trigger nằm chung một nhãn — không có tên riêng thì trình
   * đọc màn hình đọc hai combobox giống hệt nhau.
   */
  readonly parentAriaLabel = input<string>('');
  readonly size = input<CascadeSelectSize>('base');
  readonly state = input<CascadeSelectState>('default');
  /** Do form đặt qua `setDisabledState`, hoặc nơi gọi đặt thẳng. */
  readonly disabled = model<boolean>(false);
  /**
   * Nhãn nổi: `label` nằm TRONG khung, nổi lên khi focus, mở danh sách hoặc có
   * lựa chọn (cha HOẶC con). Nằm yên thì đứng đúng chỗ chữ của trigger CHA.
   */
  readonly floatingLabel = input<boolean>(false);
  /** Kiểu nhãn nổi — Figma Bordered / With background / Default. */
  readonly floatingVariant = input<FloatingVariant>('outlined');

  // ── Hành vi ──────────────────────────────────────────────────────
  readonly parentPlaceholder = input<string>('Chọn...');
  readonly placeholder = input<string>('Chọn...');
  /** Danh sách cha thường ngắn (vài Khối) nên mặc định KHÔNG có ô tìm. */
  readonly parentSearchable = input<boolean>(false);
  readonly searchable = input<boolean>(true);
  /**
   * Hàm so khớp tự viết `(option, query) => boolean`, `query` là chữ gõ vào đã
   * `trim()` (chưa bỏ dấu). Áp cho CẢ HAI bên (cha và con). `null` = bộ so khớp
   * mặc định `matchesSearch`.
   */
  readonly searchFn = input<OlSearchFn<CascadeOption> | null>(null);
  /** Nút ✕ chỉ ở bên CON — xoá cha thì ô con mất nghĩa, chọn cha khác là đủ. */
  readonly clearable = input<boolean>(true);
  /** Chọn cha xong thì mở luôn danh sách con — người dùng gần như luôn chọn tiếp. */
  readonly autoOpenChild = input<boolean>(true);
  readonly emptyText = input<string>('Không có dữ liệu');
  readonly searchPlaceholder = input<string>('Tìm kiếm...');
  /**
   * Ô tìm nằm ở đâu khi danh sách mở — áp cho bên nào tìm được
   * (`parentSearchable` / `searchable`), một input cho cả hai bên.
   *
   *   `'inline'` — thay chỗ nhãn ngay trên trigger. MẶC ĐỊNH, giữ hành vi cũ.
   *   `'panel'`  — nằm ở đầu panel, trigger vẫn hiện nhãn đang chọn. Cùng lối
   *     `ol-select`.
   */
  readonly searchPosition = input<'inline' | 'panel'>('inline');
  /**
   * Icon đứng đầu ô tìm khi `searchPosition="panel"`. Mặc định `'magnifer'`
   * như `ol-select`. Đặt `''` để bỏ hẳn icon.
   */
  readonly searchIcon = input<string>('magnifer');
  /**
   * Chữ đứng đầu ô tìm, dùng thay `searchIcon` khi muốn nhãn văn bản
   * (`'Lọc:'`, `'Tìm'`). Bỏ qua nếu `searchIcon` còn giá trị.
   */
  readonly searchPrefix = input<string>('');

  // ── Sự kiện ──────────────────────────────────────────────────────
  /** Người dùng CHỌN một cha (không phát khi cha được tự điền từ giá trị con). */
  readonly parentChange = output<any>();
  /** Panel mở, kèm bên đang mở. Chuyển thẳng từ bên này sang bên kia thì không phát. */
  readonly opened = output<CascadeSide>();
  readonly closed = output<CascadeSide>();

  // ── Tham chiếu DOM ───────────────────────────────────────────────
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly listboxRef = viewChild<ElementRef<HTMLElement>>('listboxRef');
  private readonly parentTrigger = viewChild<ElementRef<HTMLElement>>('parentTrigger');
  private readonly childTrigger = viewChild<ElementRef<HTMLElement>>('childTrigger');
  private readonly parentSearch = viewChild<ElementRef<HTMLInputElement>>('parentSearch');
  private readonly childSearch = viewChild<ElementRef<HTMLInputElement>>('childSearch');
  private readonly panelSearch = viewChild<ElementRef<HTMLInputElement>>('panelSearch');

  // ── Trạng thái ───────────────────────────────────────────────────
  /** MỘT panel cho cả hai bên — `null` là đang đóng. */
  readonly activeSide = signal<CascadeSide | null>(null);
  readonly searchQuery = signal('');
  readonly activeIndex = signal(-1);

  // ── Id & ARIA ────────────────────────────────────────────────────
  private readonly uid = `ol-cascade-select-${nextCascadeId++}`;
  readonly labelId = `${this.uid}-label`;
  readonly helperId = `${this.uid}-helper`;
  readonly listboxId = `${this.uid}-listbox`;
  readonly parentTriggerId = `${this.uid}-parent`;
  readonly childTriggerId = `${this.uid}-child`;

  readonly describedBy = computed(() => (this.helperText() ? this.helperId : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));
  readonly childAriaName = computed(() => this.ariaLabel() || this.label() || null);
  readonly parentAriaName = computed(() => {
    if (this.parentAriaLabel()) return this.parentAriaLabel();
    const name = this.childAriaName();
    return name ? `${name} (cấp trên)` : 'Cấp trên';
  });

  // ── Lớp CSS theo cỡ — lấy từ `field-tokens`, không viết tay ──────
  protected readonly boxSizeClass = computed(
    () => `${FIELD_MIN_HEIGHT[this.size()]} ${FIELD_TEXT[this.size()]}`,
  );
  /** Trigger cha sát mép TRÁI của khung: lề trái theo cỡ, lề phải là khe tới vạch ngăn. */
  protected readonly parentPadClass = computed(() => `${FIELD_PADDING_START[this.size()]} pe-2`);
  /** Trigger con sát mép PHẢI: khe tới vạch ngăn bên trái, lề phải theo cỡ. */
  protected readonly childPadClass = computed(() => `ps-2 ${FIELD_PADDING_END[this.size()]}`);
  /**
   * Đệm dọc của HỘP CHIP (đa chọn) — `multiValuePadY`: mặc định `py-1` đối
   * xứng; chỉ khi ĐANG CÓ CHIP dưới nhãn nổi Bordered mới thêm khoảng tránh
   * nhãn, theo cỡ (sm/base lệch `pt-2.5 pb-1`).
   *
   * Đặt ở hộp chip chứ KHÔNG ở trigger: đệm lệch trên trigger đẩy cả cụm
   * công tắc / ✕ / ⌄ xuống theo chip (lệch ~3px ở sm/base). `ol-select` cũng
   * chỉ dời chip, cụm cuối luôn đúng tâm cả khung.
   */
  protected readonly chipRowPadClass = computed(() =>
    multiValuePadY(this.chipsUnderLabel(), this.size()),
  );
  /** Chỉ chip mới cần tránh nhãn nổi — đa chọn thì `hasChild` là có chip. */
  private readonly chipsUnderLabel = computed(
    () => this.floatingLabel() && this.floatingVariant() === 'outlined' && this.hasChild(),
  );

  // ── CVA ──────────────────────────────────────────────────────────
  private onChange: (val: any) => void = () => {};
  private onTouched: () => void = () => {};

  // ── Lớp nổi ──────────────────────────────────────────────────────
  private readonly destroyRef = inject(DestroyRef);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly overlayContainer = inject(OlOverlayContainer);
  private detachPanel: (() => void) | null = null;
  private releaseEscape: (() => void) | null = null;
  private stopTracking: (() => void) | null = null;
  /** Bên mà panel ĐANG được neo theo — khác `activeSide()` nghĩa là phải neo lại. */
  private attachedSide: CascadeSide | null = null;
  private prevSide: CascadeSide | null = null;

  constructor() {
    /**
     * Phát `opened`/`closed` từ MỘT chỗ — cùng lý do với `ol-select`:
     * `activeSide` được `set()` ở nhiều nơi, phát tại từng nơi thì chắc chắn sót.
     *
     * Chỉ phát khi đi qua `null`. Chuyển cha → con là panel vẫn mở, chỉ đổi
     * nội dung; phát `closed` rồi `opened` ở đây sẽ làm nơi gọi tưởng ô đã đóng.
     */
    effect(() => {
      const side = this.activeSide();
      const prev = this.prevSide;
      this.prevSide = side;
      if (side && !prev) this.opened.emit(side);
      else if (!side && prev) this.closed.emit(prev);
    });

    /**
     * Chuyển panel ra `<body>` khi mở, trả về chỗ cũ khi đóng — chép
     * `ol-select`. Dùng `effect` vì `viewChild('panel')` chỉ có giá trị SAU
     * khi `@if (activeSide())` dựng xong.
     *
     * Khác `ol-select` ở chỗ chuyển bên: `@if` vẫn đúng nên phần tử panel GIỮ
     * NGUYÊN. Gọi `attach()` lần hai khi chưa gỡ thì nó ghi nhớ container làm
     * "chỗ cũ", và panel không bao giờ về lại host. Nên đổi bên là GỠ TRƯỚC rồi
     * neo lại theo trigger mới.
     */
    effect(() => {
      const side = this.activeSide();
      const el = this.panel()?.nativeElement;

      if (!side || !el) {
        this.detachPanelNow();
        return;
      }
      if (this.attachedSide === side) return;

      this.detachPanelNow();
      const anchor = this.triggerEl(side);
      if (!anchor) return;
      this.attachedSide = side;
      // Ngăn xếp Escape dùng chung: panel treo ở body nên phím Escape không
      // phải lúc nào cũng đi qua trigger. Nó nghe ở pha CAPTURE và chặn lan
      // truyền, nên nhánh Escape trong `onKeyDown` không tới được khi panel
      // đang mở — trả focus phải làm Ở ĐÂY, không thì ô tìm biến mất và focus
      // rơi về `<body>`.
      this.releaseEscape = this.overlayContainer.register(() => this.closeAndFocus(side));
      this.detachPanel = this.overlayContainer.attach(el);
      // Cha co theo nội dung (Khối ngắn); con rộng bằng trigger con.
      this.stopTracking = trackOverlayPosition(anchor, el, {
        offset: 4,
        matchWidth: side === 'child',
      });
    });

    /**
     * Có giá trị CON mà cha chưa khớp thì điền cha theo mục con.
     *
     * Form sửa thường chỉ lưu id Lớp; không điền thì ô hiện "10A2" bên phải
     * nhưng bên trái vẫn "Chọn...", và mở danh sách con ra rỗng.
     *
     * Theo dõi `options` để chạy lại khi dữ liệu về muộn (gọi API sau khi đã
     * `patchValue`). KHÔNG theo dõi `parentValue`: nơi gọi tự đổi cha bằng mã
     * thì không bị kéo ngược về.
     */
    /*
     * Đa chọn: lấy giá trị ĐẦU TIÊN trong mảng tra ra được mục con — mảng có
     * thể lẫn id đã bị xoá khỏi `options`. Mục thuộc cha khác vẫn nằm trong
     * mảng và vẫn hiện chip (tra trên TOÀN BỘ `options`); KHÔNG tỉa chúng ở
     * đây, vì tỉa là `onChange` phát ra từ trong `effect`.
     *
     * BỎ QUA giá trị rỗng (`[null]`): mỗi cha có thể có mục "Tất cả" mang
     * `value: null` riêng, nên giá trị rỗng không chỉ ra cha nào — tra nó sẽ
     * khớp mục "Tất cả" ĐẦU TIÊN và kéo cha về khối khác. Giữ cha hiện tại.
     */
    effect(() => {
      const values = this.selectedValues().filter((v) => !isEmpty(v));
      const all = this.options();
      if (!values.length) return;
      untracked(() => {
        let item: CascadeOption | undefined;
        for (const v of values) {
          item = all.find((o) => this.sameValue(this.getItemValue(o), v));
          if (item) break;
        }
        if (!item) return;
        const p = item[this.parentKey()];
        if (isEmpty(p) || this.sameValue(p, this.parentValue())) return;
        this.parentValue.set(p);
      });
    });

    this.destroyRef.onDestroy(() => this.detachPanelNow());
  }

  /** Ngắt theo dõi vị trí, trả panel về chỗ cũ, rời ngăn xếp Escape. Gọi được nhiều lần. */
  private detachPanelNow(): void {
    this.stopTracking?.();
    this.stopTracking = null;
    this.detachPanel?.();
    this.detachPanel = null;
    this.releaseEscape?.();
    this.releaseEscape = null;
    this.attachedSide = null;
  }

  private triggerEl(side: CascadeSide): HTMLElement | undefined {
    return (side === 'parent' ? this.parentTrigger() : this.childTrigger())?.nativeElement;
  }

  // ── Đọc nhãn / giá trị ───────────────────────────────────────────
  getItemLabel(item: any): string {
    if (item === null || item === undefined) return '';
    if (typeof item !== 'object') return `${item}`;
    return `${item[this.labelKey()] ?? ''}`;
  }

  getItemValue(item: any): any {
    if (item === null || item === undefined || typeof item !== 'object') return item;
    const k = this.valueKey();
    return k in item ? item[k] : item;
  }

  private sameValue(a: any, b: any): boolean {
    if (a === b) return true;
    if (isEmpty(a) || isEmpty(b)) return false;
    if (typeof a === 'object' && typeof b === 'object') {
      const k = this.valueKey();
      return a[k] !== undefined && a[k] === b[k];
    }
    return false;
  }

  /** Mục con thuộc cha đang chọn. Chưa chọn cha thì rỗng. */
  readonly childOptions = computed(() => {
    const p = this.parentValue();
    const key = this.parentKey();
    if (isEmpty(p)) return [];
    return (this.options() || []).filter((o) => this.sameValue(o?.[key], p));
  });

  readonly selectedParent = computed(
    () =>
      (this.parentOptions() || []).find((o) =>
        this.sameValue(this.getItemValue(o), this.parentValue()),
      ) ?? null,
  );

  /**
   * `value` có dạng MẢNG không. Đây là câu hỏi về KIỂU giá trị, tách khỏi
   * `multiple()` (câu hỏi về HÀNH VI: chip, giữ panel mở, ô tìm nào): có
   * `multipleToggle` thì đơn chọn cũng là mảng tối đa một phần tử.
   */
  readonly arrayValue = computed(() => this.multiple() || this.multipleToggle());

  /**
   * Giá trị con của ĐƠN CHỌN — đơn chọn dạng mảng thì bóc phần tử đầu, kể cả
   * rỗng (`[null]` → `null`, khớp mục "Tất cả"). `[]` → `null`: cư xử như đơn
   * chọn không công tắc đang `null` (mục `value: null` được đánh dấu, trigger
   * vẫn hiện placeholder vì `hasChild` là false).
   */
  private readonly singleValue = computed(() => {
    if (!this.arrayValue() || this.multiple()) return this.value();
    const values = this.selectedValues();
    return values.length ? values[0] : null;
  });

  /**
   * Tra trong TOÀN BỘ `options`, không chỉ `childOptions`: giá trị con ghi vào
   * trước khi cha kịp điền vẫn phải hiện đúng nhãn, không nháy "Chọn...".
   */
  readonly selectedChild = computed(
    () =>
      (this.options() || []).find((o) =>
        this.sameValue(this.getItemValue(o), this.singleValue()),
      ) ?? null,
  );

  /**
   * Giá trị con đang chọn, LUÔN là mảng — cùng lối `selectedValues` của
   * `ol-select`, để `isSelected`, chip và effect điền cha chỉ có một đường đọc.
   *
   * `arrayValue` mà `value` không phải mảng (form chưa ghi gì, còn `null` mặc
   * định) thì coi như `[]`. Không thì: rỗng theo `isEmpty` là `[]`, còn lại `[v]`.
   */
  readonly selectedValues = computed<any[]>(() => {
    const v = this.value();
    if (this.arrayValue()) return Array.isArray(v) ? v : [];
    return isEmpty(v) ? [] : [v];
  });

  readonly hasParent = computed(() => !isEmpty(this.parentValue()));
  /** Mảng rỗng là CHƯA CHỌN — không thì `[]` làm nhãn nổi nổi và nút ✕ hiện vô cớ. */
  readonly hasChild = computed(() =>
    this.arrayValue() ? this.selectedValues().length > 0 : !isEmpty(this.value()),
  );

  /**
   * Nhãn nổi: có cha HOẶC có con. Dùng cùng `isEmpty` với phần hiển thị —
   * `0` là có giá trị, chuỗi rỗng thì không (trigger đang hiện placeholder).
   */
  protected readonly hasAnyValue = computed(() => this.hasParent() || this.hasChild());
  /** Panel đang mở, bên nào cũng được — nhãn nổi dù chưa chọn gì. */
  protected readonly isOpen = computed(() => this.activeSide() !== null);
  /** Ô tìm trên trigger của bên `side` (lối `'inline'`), chỉ khi bên đó đang mở. */
  protected inlineSearchActive(side: CascadeSide): boolean {
    return (
      this.searchPosition() === 'inline' && this.activeSide() === side && this.isSearchable(side)
    );
  }
  /** Ô tìm ở đầu panel (lối `'panel'`) cho bên đang mở. */
  protected readonly panelSearchActive = computed(() => {
    const side = this.activeSide();
    return !!side && this.searchPosition() === 'panel' && this.isSearchable(side);
  });

  readonly parentDisplay = computed(() => {
    const item = this.selectedParent();
    return item ? this.getItemLabel(item) : this.hasParent() ? `${this.parentValue()}` : '';
  });

  /**
   * Nhãn của một giá trị con — cho chip đa chọn. Tra trong TOÀN BỘ `options`
   * như `selectedChild`; không thấy thì hiện chính giá trị.
   */
  getChildLabel(val: any): string {
    const item = (this.options() || []).find((o) => this.sameValue(this.getItemValue(o), val));
    return item ? this.getItemLabel(item) : isEmpty(val) ? '' : `${val}`;
  }

  readonly childDisplay = computed(() => {
    const item = this.selectedChild();
    if (item) return this.getItemLabel(item);
    // `[null]` mà không có mục `value: null` thì để trống, không in chữ "null".
    const v = this.singleValue();
    return this.hasChild() && !isEmpty(v) ? `${v}` : '';
  });

  private isSearchable(side: CascadeSide): boolean {
    return side === 'parent' ? this.parentSearchable() : this.searchable();
  }

  // ── Lọc ──────────────────────────────────────────────────────────
  /**
   * Danh sách của bên ĐANG MỞ, đã lọc theo ô tìm.
   *
   * Mặc định `matchesSearch`: bỏ dấu cả hai phía ("10a" ra "10A2", "hoa" ra
   * "Hoá"), và khớp theo tiền tố từ / chữ cái đầu ("10 ly hoa" ra "10 LÝ - HÓA",
   * "12 sn" ra "12 SONG NGỮ"). `searchFn` thay hẳn bộ mặc định.
   */
  readonly items = computed<CascadeOption[]>(() => {
    const side = this.activeSide();
    if (!side) return [];
    const list = side === 'parent' ? this.parentOptions() || [] : this.childOptions();
    if (!this.isSearchable(side)) return list;
    const q = (this.searchQuery() ?? '').trim();
    if (!q) return list;
    const fn = this.searchFn();
    return list.filter((o) => (fn ? fn(o, q) : matchesSearch(this.getItemLabel(o), q)));
  });

  isSelected(item: CascadeOption): boolean {
    const val = this.getItemValue(item);
    if (this.activeSide() === 'parent') return this.sameValue(val, this.parentValue());
    // Đơn chọn so THẲNG với giá trị đơn, không qua `selectedValues()`: mục
    // "Tất cả" mang `value: null` phải được đánh dấu khi ô đang `null` (hay
    // `[]` khi `arrayValue`), mà `selectedValues()` khi đó là `[]` nên sẽ
    // không bao giờ khớp.
    if (!this.multiple()) return this.sameValue(val, this.singleValue());
    return this.selectedValues().some((v) => this.sameValue(val, v));
  }

  /**
   * Mở panel thì đánh dấu MỤC ĐANG CHỌN; chưa chọn gì thì `-1` (BUG-021 của
   * `ol-select`). Đa chọn: mục đã chọn ĐẦU TIÊN theo thứ tự danh sách.
   */
  private selectedIndex(): number {
    return this.items().findIndex((o) => this.isSelected(o));
  }

  optionId(i: number): string {
    return `${this.listboxId}-option-${i}`;
  }

  readonly activeOptionId = computed(() => {
    const i = this.activeIndex();
    return i >= 0 ? this.optionId(i) : null;
  });

  // ── Mở / đóng ────────────────────────────────────────────────────
  /**
   * Kiểm CẢ host LẪN panel — panel đã bị `attach()` chuyển ra `<body>`, không
   * còn là con của host. Chỉ kiểm host thì bấm vào chính panel cũng bị coi là
   * bấm ra ngoài (đã đo ở `ol-select`).
   */
  onDocumentClick(e: MouseEvent): void {
    if (!this.activeSide()) return;
    const path = e.composedPath();
    const panelEl = this.panel()?.nativeElement;
    const inside =
      path.includes(this.elementRef.nativeElement) || (!!panelEl && path.includes(panelEl));
    if (!inside) this.close();
  }

  toggle(side: CascadeSide): void {
    if (this.disabled()) return;
    if (this.activeSide() === side) this.close();
    else this.open(side);
  }

  open(side: CascadeSide): void {
    if (this.disabled()) return;
    this.searchQuery.set('');
    this.activeSide.set(side);
    this.activeIndex.set(this.selectedIndex());

    // `setTimeout` vì `@if` chưa dựng xong ô tìm / danh sách ở thời điểm này.
    // Không tìm được thì đưa focus về trigger — trường hợp mở con sau khi bấm
    // chọn cha, focus đang ở đâu đó ngoài ô.
    setTimeout(() => {
      if (this.activeSide() !== side) return;
      this.focusSearchOrTrigger(side);
      const i = this.activeIndex();
      if (i >= 0) this.scrollToOption(i);
    });
  }

  private focusSearchOrTrigger(side: CascadeSide): void {
    const search =
      this.searchPosition() === 'panel'
        ? this.panelSearch()
        : side === 'parent'
          ? this.parentSearch()
          : this.childSearch();
    (search?.nativeElement ?? this.triggerEl(side))?.focus();
  }

  close(): void {
    if (!this.activeSide()) return;
    this.activeSide.set(null);
    this.activeIndex.set(-1);
    this.searchQuery.set('');
    this.onTouched();
  }

  onSearchInput(e: Event): void {
    this.searchQuery.set((e.target as HTMLInputElement).value);
    this.activeIndex.set(this.items().length ? 0 : -1);
  }

  // ── Chọn ─────────────────────────────────────────────────────────
  selectItem(item: CascadeOption): void {
    const side = this.activeSide();
    if (!side || !item || item.disabled || this.disabled()) return;
    const val = this.getItemValue(item);

    if (side === 'parent') {
      // Chọn LẠI đúng cha cũ thì giữ Lớp — xoá đi là mất lựa chọn hợp lệ vô cớ.
      if (!this.sameValue(val, this.parentValue())) {
        this.parentValue.set(val);
        this.parentChange.emit(val);
        // Dạng mảng xoá về `[]`, không về `null` — form luôn nhận mảng.
        if (this.arrayValue()) {
          if (this.hasChild()) this.setValue([]);
        } else if (!isEmpty(this.value())) this.setValue(null);
      }
      if (this.autoOpenChild()) this.open('child');
      else this.closeAndFocus('parent');
      return;
    }

    if (this.multiple()) {
      // Bật/tắt rồi GIỮ panel mở, focus và mục đánh dấu ở nguyên chỗ để chọn
      // tiếp. Khác `ol-select`: KHÔNG xoá ô tìm — xoá thì `items()` lọc lại và
      // `activeIndex` trỏ sang một dòng khác hẳn.
      //
      // Mục giá trị rỗng ("Tất cả" `value: null`) LOẠI TRỪ mọi mục khác: chọn
      // nó thì bỏ hết phần còn lại; chọn mục thường thì bỏ nó đi — giao diện
      // không bao giờ tự sinh `[null, 102]`. Không dính mục rỗng thì bật/tắt
      // như thường.
      const current = this.selectedValues();
      const has = (list: any[]) => list.some((v) => this.sameValue(v, val));
      const pickedEmpty = isEmpty(val);
      if (current.some((v) => isEmpty(v) !== pickedEmpty)) {
        // Đang có mục KHÁC LOẠI (rỗng ↔ thường): bỏ loại kia và THÊM / giữ mục
        // vừa chọn — bước này không bao giờ bỏ chọn, kể cả khi mục đã có sẵn:
        // `[null, 102]` + 102 → `[102]`, `[null, 102]` + null → `[null]`.
        const base = current.filter((v) => isEmpty(v) === pickedEmpty);
        this.setValue(has(base) ? base : [...base, val]);
      } else {
        this.setValue(
          has(current) ? current.filter((v) => !this.sameValue(v, val)) : [...current, val],
        );
      }
      return;
    }

    // Đơn chọn dạng mảng ghi ĐÚNG mục đã chọn, kể cả "Tất cả" (`value: null`)
    // → `[null]`. `[]` chỉ có nghĩa "chưa chọn gì".
    this.setValue(this.arrayValue() ? [val] : val);
    this.closeAndFocus('child');
  }

  /** Gỡ một chip (đa chọn) — nút × trên chip, hoặc Backspace khi ô tìm trống. */
  removeValue(val: any, e: Event): void {
    // Chặn nổi bọt — nút × nằm TRONG trigger con, để lọt thì cú bấm mở danh sách.
    e.stopPropagation();
    if (this.disabled()) return;
    this.setValue(this.selectedValues().filter((v) => !this.sameValue(v, val)));
  }

  clear(e: Event): void {
    // Chặn nổi bọt — không thì cú bấm tới trigger con và mở danh sách.
    e.stopPropagation();
    if (this.disabled()) return;
    this.setValue(this.arrayValue() ? [] : null);
    this.searchQuery.set('');
  }

  /**
   * Công tắc "Chọn nhiều" trong trigger con. Chuẩn hoá giá trị NGAY TẠI ĐÂY,
   * trong thao tác của người dùng — không làm trong `effect`, vì như thế là
   * `onChange` phát ra từ `effect`.
   *
   * Có `multipleToggle` thì giá trị luôn là mảng, lật chỉ đổi SỐ phần tử: bật
   * giữ nguyên mảng, tắt giữ phần tử ĐẦU (`slice(0, 1)`, `[]` vẫn là `[]`).
   * Vẫn ghi lại cả khi bật, để form đang giữ giá trị trần (ghi qua
   * `writeValue`) nhận về đúng dạng mảng.
   *
   * Panel giữ nguyên trạng thái (mở vẫn mở, đóng vẫn đóng); về đơn chọn thì
   * lần chọn kế tiếp mới đóng (`selectItem` rẽ nhánh theo `multiple()`).
   */
  toggleMultiple(): void {
    if (this.disabled()) return;
    const next = !this.multiple();
    // Đọc TRƯỚC khi lật: `selectedValues()` phụ thuộc `multiple()`.
    const v = this.value();
    const values = this.selectedValues();
    this.multiple.set(next);
    if (this.multipleToggle()) this.setValue(next ? values : values.slice(0, 1));
    // Gọi bằng mã khi không có công tắc: đổi kiểu như cũ. Đã là mảng (nơi gọi
    // đổi `[multiple]` mà không ghi lại giá trị) thì giữ, không bọc lồng mảng.
    else if (next) this.setValue(Array.isArray(v) ? v : isEmpty(v) ? [] : [v]);
    else this.setValue(values[0] ?? null);

    // Ô tìm inline của bên con nằm ở hai nhánh `@if (multiple())` khác nhau:
    // lật chế độ là dựng LẠI ô đó, nếu nó đang giữ focus thì focus rơi về
    // `<body>`. Chỉ trả focus khi nó THẬT SỰ rơi: bấm/gõ chính công tắc thì
    // focus đang ở công tắc và phải ở yên đó. (Safari không focus nút khi bấm
    // chuột — focus rời ô tìm về `<body>`, nhánh này đưa nó lại ô tìm.)
    if (this.activeSide() === 'child') {
      setTimeout(() => {
        const active = document.activeElement;
        const lost = !active || active === document.body || !active.isConnected;
        if (lost && this.activeSide() === 'child') this.focusSearchOrTrigger('child');
      });
    }
  }

  private setValue(v: any): void {
    this.value.set(v);
    this.onChange(v);
    this.onTouched();
  }

  /**
   * Đóng rồi trả focus về trigger. Ô tìm nằm trong `@if` nên biến mất khi
   * đóng — không trả thì focus rơi về `<body>` và Tab bắt đầu lại từ đầu trang.
   */
  private closeAndFocus(side: CascadeSide): void {
    this.close();
    this.triggerEl(side)?.focus();
  }

  // ── Bàn phím ─────────────────────────────────────────────────────
  onKeyDown(e: KeyboardEvent, side: CascadeSide): void {
    if (this.disabled()) return;
    // Phím gõ trên NÚT nằm trong trigger (công tắc, × của chip, ✕ xoá) là của
    // nút đó: Space/Enter để trình duyệt kích `click` của nút — `preventDefault`
    // ở đây sẽ nuốt mất cú kích ấy. Chỉ Tab (đóng panel lơ lửng khi rời ô) và
    // Escape (đường lui) vẫn đi tiếp.
    if (e.target instanceof HTMLButtonElement && e.key !== 'Tab' && e.key !== 'Escape') return;
    const isOpen = this.activeSide() === side;

    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) return this.open(side);
        this.moveActive(e.key === 'ArrowDown' ? 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (!isOpen) return this.open(side);
        {
          const item = this.items()[this.activeIndex()];
          if (item) this.selectItem(item);
        }
        break;
      case 'Escape':
        // Thường do ngăn xếp Escape xử lý trước (xem effect lớp nổi); nhánh
        // này là đường lui khi không có lớp nào đăng ký.
        if (isOpen) {
          e.preventDefault();
          this.closeAndFocus(side);
        }
        break;
      case 'Backspace':
        // Đa chọn, bên con: ô tìm trống thì Backspace gỡ chip CUỐI — chép
        // `ol-select`. Còn chữ thì Backspace là xoá chữ, không đụng tới chip.
        if (side === 'child' && this.multiple() && !this.searchQuery()) {
          const values = this.selectedValues();
          if (values.length) this.removeValue(values[values.length - 1], e);
        }
        break;
      case ' ':
        // Space MỞ danh sách chỉ khi bên đó KHÔNG tìm được — nếu không nó là
        // một ký tự hợp lệ trong từ khoá.
        if (!isOpen && !this.isSearchable(side)) {
          e.preventDefault();
          this.open(side);
        }
        break;
      case 'ArrowRight':
      case 'ArrowLeft':
        // Chỉ khi bên này ĐANG ĐÓNG: lúc mở, ←/→ là di con trỏ trong ô tìm.
        if (isOpen) break;
        if (side === 'parent' && e.key === 'ArrowRight') {
          e.preventDefault();
          this.childTrigger()?.nativeElement.focus();
        } else if (side === 'child' && e.key === 'ArrowLeft') {
          e.preventDefault();
          this.parentTrigger()?.nativeElement.focus();
        }
        break;
      case 'Tab':
        // Rời ô bằng Tab thì đóng — panel treo ở body, để lại là lơ lửng.
        // Từ ô tìm TRONG PANEL (đang ở cuối `<body>`): trả focus về trigger
        // TRƯỚC khi trình duyệt chạy Tab, để Tab đi tiếp từ đúng chỗ trong form.
        if (isOpen) {
          if (e.target === this.panelSearch()?.nativeElement) this.closeAndFocus(side);
          else this.close();
        }
        break;
    }
  }

  /** Chuột rê tới mục nào thì đánh dấu mục đó, dùng chung một nền với bàn phím. */
  protected highlight(i: number): void {
    if (this.activeIndex() !== i && !this.items()[i]?.disabled) this.activeIndex.set(i);
  }

  private moveActive(step: 1 | -1): void {
    const list = this.items();
    const total = list.length;
    if (!total) return;
    let i = this.activeIndex();
    // Chưa đánh dấu (`-1`): ↓ về mục ĐẦU, ↑ về mục CUỐI — xem chú thích cùng
    // chỗ ở `ol-select` về lỗi bỏ qua mục cuối.
    if (i < 0) i = step === 1 ? -1 : 0;
    // Vòng qua mục bị vô hiệu, dừng sau đủ một vòng để không lặp vô tận.
    for (let d = 0; d < total; d++) {
      i = (i + step + total) % total;
      if (!list[i]?.disabled) break;
    }
    this.activeIndex.set(i);
    this.scrollToOption(i);
  }

  /**
   * Chặn `mousedown` trong panel để focus Ở LẠI ô tìm / trigger — trừ khi bấm
   * vào CHÍNH ô tìm của panel: chặn ở đó thì không đặt được con trỏ, không bôi
   * đen được chữ đã gõ.
   */
  protected onPanelMouseDown(e: MouseEvent): void {
    if (e.target instanceof HTMLInputElement) return;
    e.preventDefault();
  }

  private scrollToOption(i: number): void {
    const el = this.listboxRef()?.nativeElement;
    const optionEl = el?.querySelector(`[data-option-index="${i}"]`) as HTMLElement | null;
    // jsdom không cài `scrollIntoView` — kiểm kiểu hàm chứ không bọc `try`.
    if (typeof optionEl?.scrollIntoView === 'function') {
      optionEl.scrollIntoView({ block: 'nearest' });
    }
  }

  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Dạng mảng: form ghi rỗng (`null`/`undefined`/`''`) thì về `[]`. Có
   * `multipleToggle` thì nhận cả giá trị trần, bọc thành `[v]`; `multiple` không
   * công tắc giữ luật cũ — thứ không phải mảng là `[]`. Đơn chọn có công tắc
   * mà form ghi mảng: giữ tối đa MỘT phần tử ĐẦU, kể cả rỗng (`[null]` là đã
   * chọn mục "Tất cả").
   *
   * Chỉ đổi giá trị TRONG ô, không gọi `onChange` — form vẫn giữ giá trị gốc
   * cho tới thao tác kế tiếp của người dùng.
   */
  writeValue(val: any): void {
    if (!this.arrayValue()) this.value.set(val);
    else if (!Array.isArray(val)) {
      this.value.set(this.multipleToggle() && !isEmpty(val) ? [val] : []);
    } else if (this.multiple()) this.value.set(val);
    else this.value.set(val.slice(0, 1));
  }

  registerOnChange(fn: (val: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
    if (isDisabled) this.close();
  }
}
