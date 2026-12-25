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
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { mynaui_select_multiple, mynaui_select_multiple_solid } from '@edmicro/olkit-icons/mynaui';
import { matchesSearch, type OlSearchFn } from '@edmicro/olkit/core';
import { OlDropdownState } from '@edmicro/olkit/dropdown';
import { OlSpinner } from '@edmicro/olkit/spinner';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import {
  OlFieldFrame,
  OlFieldLabel,
  FIELD_ICON_RESERVE_START,
  FIELD_ICON_RESERVE_END,
  FIELD_SWITCH_ICON_RESERVE_END,
  FIELD_PADDING_START,
  FIELD_PADDING_END,
  multiValuePadY,
  type FieldSize,
  type FloatingVariant,
  type LabelPosition,
  fieldLabelLayout,
} from '@edmicro/olkit/forms-shared';
import { OlOverlayContainer } from '@edmicro/olkit/core';
import { trackOverlayPosition } from '@edmicro/olkit/core';

/**
 * Thang cỡ theo Figma: `sm | base | lg`.
 *
 * `'md'` là **BÍ DANH `@deprecated` của `'base'`** — quét toàn repo: **0 chỗ
 * dùng** (cả docs app lẫn lib). Giữ cho mã ngoài đang gọi vì `@edmicro/olkit`
 * đã publish công khai; bỏ input công khai là breaking change cho consumer mà
 * repo không đo được. Dùng `'base'` cho mã mới.
 *
 * Cùng cách xử lý với `variant`/`currentPage` của `ol-pagination`.
 *
 * Họ form là `sm | base | lg | xl` (`ol-input`, `ol-timepicker`,
 * `ol-datepicker`), và `ol-select` **có đủ cả bốn** — `xl` đi qua bảng chuẩn
 * `FIELD_HEIGHT`/`FIELD_PADDING_X` trong `forms/shared/field-tokens.ts` như
 * mọi cỡ khác.
 *
 * (Chú thích cũ ở đây ghi "ol-select thiếu xl" — đã LẠC HẬU, gỡ 2026-09-23.
 * Bảng API của ba trang docs chép theo nó nên cũng thiếu `xl`; `check:api:days`
 * bắt được, nhưng guard đó chưa bao giờ chạy vì vòng lặp gọi guard dùng regex
 * `check:[a-z-]*` — không khớp tên có HAI dấu hai chấm.)
 */
export type SelectSize = 'sm' | 'base' | 'lg' | 'xl' | 'md';
export type SelectState = 'default' | 'error' | 'success';

export interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
  /**
   * Chip của mục này KHÔNG có nút gỡ, và Backspace cũng không gỡ được.
   *
   * Khác `disabled`: `disabled` chặn CHỌN mục, `locked` cho chọn nhưng không
   * cho bỏ. Dùng cho thành viên bắt buộc, nhãn hệ thống, phân loại chỉ đọc.
   * Nơi gọi vẫn gỡ được bằng cách ghi thẳng vào `value` — đây là ràng buộc ở
   * giao diện, không phải ở dữ liệu.
   */
  locked?: boolean;
  /**
   * Icon đứng đầu mục, hiện CẢ trong danh sách LẪN trên ô đóng khi mục này
   * được chọn. Tên icon theo `OlIconService` (`'star'` hoặc `'lucide:star'`).
   */
  icon?: string;
  /**
   * Chữ đứng đầu mục — dùng thay `icon` khi phần đầu là văn bản: mã lớp
   * (`'12A1'`), chữ cái đầu, emoji. Bỏ qua nếu đã có `icon`.
   */
  prefix?: string;
  /**
   * Class màu cho phần đầu, ví dụ `'text-fg-success'`. Bỏ trống thì phần đầu
   * theo màu chữ của dòng.
   *
   * Nhận CLASS chứ không nhận mã màu: mã màu cứng không đổi theo theme và
   * không đổi theo chế độ tối — đúng lớp lỗi đã sửa ở `dark:text-white`.
   */
  prefixClass?: string;
  [key: string]: any;
}

/** Một dòng trong danh sách đã dựng phẳng — tiêu đề nhóm hoặc mục chọn được. */
interface FlatRow {
  kind: 'group' | 'option';
  label: string;
  item?: any;
  /** Chỉ số trong danh sách MỤC (bỏ qua tiêu đề) — dùng cho bàn phím và aria. */
  index: number;
  /** Chỉ ở dòng `group`: đây có phải nhóm ĐẦU TIÊN không (để không kẻ đường ngăn thừa). */
  isFirstGroup?: boolean;
}

let nextSelectId = 0;

/** `0`/`false` là giá trị hợp lệ; chỉ `null`/`undefined`/`''` là chưa chọn (xem `selectedValues`). */
function isEmptyValue(v: unknown): boolean {
  return v === null || v === undefined || v === '';
}

/**
 * `ol-select` — ô chọn có TÌM KIẾM, ĐA CHỌN, GOM NHÓM và CUỘN ẢO.
 *
 * Bản trước là thẻ `<select>` HTML gốc bọc khung Figma: 11 input, 0 output,
 * không tìm kiếm, không đa chọn. Bản này dựng danh sách riêng nên làm được
 * những việc `<select>` gốc không cho phép.
 *
 * ĐỌC `ng-select` 24.1.2 ĐỂ HỌC CÁCH LÀM, KHÔNG CHÉP MÃ và KHÔNG CÀI NÓ:
 *
 *   · Cuộn ảo — nó tính `indexByScrollTop = scrollTop / itemHeight`, lấy
 *     `end = ceil(index) + itemsPerViewport + 1`, rồi chèn đệm trên/dưới cho
 *     thanh cuộn đúng độ dài. Ở đây làm y hệt nguyên lý ấy bằng `computed`,
 *     không cần `@angular/cdk`.
 *   · Vai trò ARIA — `role="listbox"` cho danh sách, `role="option"` cho mục,
 *     `aria-activedescendant` trỏ mục đang đánh dấu.
 *   · Gỡ nảy cho ô tìm — gộp nhiều phím thành một lượt gọi.
 *
 * KHÁC ng-select ở hai chỗ, cố ý:
 *   · nó nhận `typeahead` là một `Subject` để nơi gọi tự nối toán tử RxJS;
 *     ở đây là `output` + `debounceMs` sẵn, nơi gọi chỉ cần một hàm.
 *   · nó là ô chọn trần, phần nhãn/lỗi người dùng tự dựng; ở đây `label`,
 *     `helperText`, `state`, `required` nằm sẵn trong component theo Figma.
 */
@Component({
  selector: 'ol-select',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlIcon,
    OlSpinner,
    OlFieldFrame,
    OlFieldLabel,
    OlDropdownState,
    OlTooltipDirective,
  ],
  templateUrl: './select.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlSelect),
      multi: true,
    },
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
      'chevron-down':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m6 9l6 6l6-6"/></svg>',
      magnifier:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="m20 20l-3-3"/></svg>',
      mynaui_select_multiple,
      mynaui_select_multiple_solid,
    }),
  ],
})
export class OlSelect implements ControlValueAccessor {
  // ── API cũ, GIỮ NGUYÊN tên và ý nghĩa ────────────────────────────
  readonly value = model<any>(null);
  readonly options = input<SelectOption[]>([]);
  readonly label = input<string>('');
  /**
   * Tên trợ năng khi KHÔNG có `label()` nhìn thấy được. Có `label()` thì
   * `aria-labelledby` đã lo — không cần truyền cái này.
   */
  readonly ariaLabel = input<string>('');
  readonly size = input<SelectSize>('base');
  readonly helperText = input<string>('');
  readonly state = input<SelectState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly leftIcon = input<boolean>(false);
  readonly id = input<string>('');

  /**
   * `model()` chứ không `input()`: Reactive Forms gọi `setDisabledState()`,
   * cần `set()` được. Cách dùng từ ngoài không đổi.
   */
  readonly disabled = model<boolean>(false);

  // ── API mới ──────────────────────────────────────────────────────
  /**
   * Nhãn nổi: `label` nằm TRONG khung, nổi lên khi focus, mở danh sách hoặc có
   * lựa chọn. Đa chọn: nhãn nằm yên ở dòng đầu, nổi lên không đẩy thẻ.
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
  readonly placeholder = input<string>('Chọn...');
  /**
   * `model()` để công tắc "Chọn nhiều" trong ô (`multipleToggle`) ghi
   * ngược ra được: `[(multiple)]`. `[multiple]="x"` vẫn chạy như cũ.
   */
  readonly multiple = model<boolean>(false);
  /**
   * Hiện công tắc "Chọn nhiều" trong ô, ngay trước nút xoá / chevron, để người
   * dùng tự bật/tắt đa chọn.
   *
   * Bật input này thì giá trị LUÔN là mảng, ở cả hai chế độ — lật công tắc
   * không đổi kiểu giá trị của form. Chế độ đơn: mảng tối đa một phần tử
   * (`[v]`, trống là `[]`, không bao giờ `null`).
   */
  readonly multipleToggle = input<boolean>(false);
  /** `aria-label` của công tắc — công tắc không có nhãn chữ hiển thị. */
  readonly multipleToggleText = input<string>('Chọn nhiều');
  readonly multipleToggleTooltip = input<string>('Bật để chọn nhiều mục cùng lúc');
  readonly searchable = input<boolean>(true);
  readonly clearable = input<boolean>(true);
  readonly loading = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly labelKey = input<string>('label');
  readonly valueKey = input<string>('value');
  readonly groupBy = input<string>('');
  /**
   * Tiêu đề khi danh sách rỗng. Bỏ trống thì theo Figma: có từ khoá →
   * "Không tìm thấy “…”", chưa có mục nào → "Chưa có mục nào".
   */
  readonly emptyText = input<string>('');
  readonly searchPlaceholder = input<string>('Tìm kiếm...');

  /**
   * Đẩy danh sách ra `<body>` thay vì để trong cây DOM của component.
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

  /** Tối đa bao nhiêu mục được chọn ở chế độ đa chọn. 0 = không giới hạn. */
  readonly maxSelectedItems = input<number>(0);

  /** Đóng danh sách ngay sau khi chọn. Mặc định: đơn chọn đóng, đa chọn không. */
  readonly closeOnSelect = input<boolean | null>(null);

  /** Ẩn mục đã chọn khỏi danh sách (chỉ có nghĩa ở chế độ đa chọn). */
  readonly hideSelected = input<boolean>(false);

  /**
   * Cho tạo giá trị chưa có trong `options`: gõ rồi bấm nút thêm, hoặc Enter
   * khi không có mục nào đang được chọn bằng bàn phím.
   *
   * Cùng tên và cùng ý nghĩa với `allowCreate` của `ol-autocomplete` — đừng
   * đặt tên khác cho cùng một khái niệm.
   */
  readonly allowCreate = input<boolean>(false);

  /** Mẫu chữ trên nút tạo mới; `{term}` thay bằng chữ người dùng đang gõ. */
  readonly createText = input<string>('Thêm mới: {term}');

  /** Kẻ một đường ngăn giữa các nhóm (chỉ có nghĩa khi `groupBy` bật). */
  readonly groupSeparator = input<boolean>(false);

  /**
   * Ô tìm nằm ở đâu khi danh sách mở.
   *
   *   `'inline'` — thay chỗ nhãn ngay trên ô đóng. MẶC ĐỊNH, giữ nguyên hành
   *     vi từ trước và cùng lối với `ol-autocomplete`.
   *   `'panel'`  — nằm ở đầu panel, ô đóng vẫn hiện nhãn đang chọn. Cùng lối
   *     với `ol-command` và với combobox của reui.
   *
   * Để mặc định `'inline'` vì 11 nơi trong repo đang dùng lối đó; đổi mặc
   * định là đổi hành vi của cả 11 chỗ mà không ai yêu cầu.
   */
  readonly searchPosition = input<'inline' | 'panel'>('inline');

  /**
   * Icon đứng đầu ô tìm khi `searchPosition="panel"`.
   *
   * Mặc định `'magnifer'` — cùng icon `ol-command` và `ol-autocomplete` dùng,
   * và Figma `ol-autocomplete-examples` (#1149:53126) cho thấy **6/6 Type đều
   * có `search` trong ô nhập**, nên có icon là đúng thiết kế chứ không phải
   * lựa chọn tuỳ ý.
   *
   * KHÔNG ăn theo `icon` của mục đang chọn: đây là icon của Ô TÌM (việc tìm),
   * còn icon mục nói về chính mục đó — hai nghĩa khác nhau. Đặt `''` để bỏ
   * hẳn icon.
   */
  readonly searchIcon = input<string>('magnifer');

  /**
   * Chữ đứng đầu ô tìm, dùng thay `searchIcon` khi muốn nhãn văn bản
   * (`'Lọc:'`, `'Tìm'`). Bỏ qua nếu `searchIcon` còn giá trị.
   */
  readonly searchPrefix = input<string>('');

  /**
   * Icon CỐ ĐỊNH của ô đóng — luôn hiện, dù đã chọn hay chưa.
   *
   * KHÁC `icon` của mục: cái đó đổi theo mục đang chọn, cái này đứng yên.
   * Dùng khi ô chọn có một nghĩa cố định — `🗓 Ngày thi`, `👤 Người phụ
   * trách` — và chỉ phần GIÁ TRỊ bên phải đổi. Đây là lối reui dùng cho
   * `Set start` · `Add label` · `No assignee`.
   *
   * Khai cả `triggerIcon` và `icon` của mục thì `triggerIcon` thắng: nhãn cố
   * định không được nhảy theo mục, nếu không nó hết cố định.
   */
  readonly triggerIcon = input<string>('');

  /**
   * Nhãn CỐ ĐỊNH đứng trước giá trị trong ô đóng — luôn hiện như
   * `triggerIcon`. Đặt tên qua input, người dùng cuối không sửa.
   */
  readonly triggerLabel = input<string>('');

  // ── Lọc từ xa ────────────────────────────────────────────────────
  /** Bật thì component NGỪNG tự lọc, chỉ phát `search`. */
  readonly remoteSearch = input<boolean>(false);
  /**
   * Hàm so khớp tuỳ chỉnh `(option, query) => boolean`; `query` là chữ người
   * dùng gõ, đã `trim()`, chưa bỏ dấu. `null` = bộ so khớp mặc định
   * (`matchesSearch` trên nhãn và `subLabel`). Bỏ qua khi `remoteSearch`.
   */
  readonly searchFn = input<OlSearchFn | null>(null);
  readonly minTermLength = input<number>(0);
  readonly debounceMs = input<number>(300);
  readonly typeToSearchText = input<string>('Gõ để tìm kiếm...');

  // ── Cuộn ảo ──────────────────────────────────────────────────────
  /**
   * Chỉ vẽ những mục trong tầm nhìn. Danh sách vài nghìn trường/học sinh mà
   * vẽ hết thì trình duyệt đơ.
   *
   * Nguyên lý học từ `ng-select`: biết `itemHeight` cố định thì suy ra được
   * mục đầu từ `scrollTop`, rồi chèn đệm trên/dưới cho thanh cuộn đúng độ
   * dài. Không cần `@angular/cdk`.
   */
  readonly virtualScroll = input<boolean>(false);

  /** Chiều cao MỘT dòng (px). Phải khớp thật, sai là nhảy chỗ khi cuộn. */
  readonly itemHeight = input<number>(40);

  /** Vẽ dư bao nhiêu dòng trên/dưới tầm nhìn cho đỡ giật. */
  readonly bufferAmount = input<number>(4);

  // ── Sự kiện ──────────────────────────────────────────────────────
  readonly search = output<string>();
  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly cleared = output<void>();
  readonly added = output<any>();
  readonly removed = output<any>();
  readonly selectionChange = output<any>();

  @ContentChild('optionTemplate') optionTemplate?: TemplateRef<any>;
  @ContentChild('labelTemplate') labelTemplate?: TemplateRef<any>;

  /**
   * HỘP BỌC của lớp nổi — `appendTo="body"` đẩy chính phần tử này ra `<body>`,
   * nên nó phải chứa CẢ ô tìm (khi `searchPosition="panel"`) lẫn danh sách.
   * Trỏ vào riêng listbox thì hai phần tách nhau khi đẩy ra body.
   */
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  /** Vùng CUỘN — là thẻ `role="listbox"`, không phải hộp bọc. */
  private readonly listboxRef = viewChild<ElementRef<HTMLElement>>('listboxRef');
  /** Ô tìm ở đầu panel, để chuyển focus vào khi mở. */
  private readonly oTimPanel = viewChild<ElementRef<HTMLInputElement>>('oTimPanel');
  private readonly inlineSearch = viewChild<ElementRef<HTMLInputElement>>('inlineSearch');
  /**
   * Thẻ `role="combobox"` — ô có viền người dùng bấm vào. Là ô NEO của panel,
   * và là nơi trả focus về sau khi chọn xong và panel đóng.
   */
  private readonly combobox = viewChild.required<ElementRef<HTMLElement>>('combobox');
  /** Khung ngoài cùng (nhãn + ô + chữ trợ giúp) — mép trên của nó là mép trên nhãn. */
  private readonly fieldRoot = viewChild.required<ElementRef<HTMLElement>>('fieldRoot');

  // ── Trạng thái ───────────────────────────────────────────────────
  readonly isOpen = signal(false);
  readonly searchQuery = signal('');
  readonly activeIndex = signal(-1);
  readonly scrollTop = signal(0);
  readonly panelHeight = signal(240);

  private readonly uid = `ol-select-${nextSelectId++}`;
  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  /**
   * Id của `<label>`, để combobox trỏ vào bằng `aria-labelledby`.
   *
   * `<label for>` chỉ đặt tên cho form control GỐC (`input`, `select`,
   * `textarea`, `button`) — KHÔNG cho `<div role="combobox">` dù id khớp
   * hoàn toàn. Đo `/select`: 32/32 combobox không có tên trong cây trợ năng
   * trong khi `labelFor` và `idCombobox` khớp y nhau (BUG-030).
   */
  readonly labelId = computed(() => `${this.inputId()}-label`);
  /**
   * Id của nhãn cố định NẰM TRONG ô đóng (`triggerLabel`).
   *
   * Chữ đó đã có trong `textContent` của combobox, nhưng `role="combobox"`
   * khiến trình đọc màn hình coi nội dung là GIÁ TRỊ chứ không phải TÊN —
   * nghe ra "combobox, Khối: Khối 10" mà vẫn không biết đang chọn cái gì.
   * Trỏ vào chính `<span>` đó nên tên nghe được trùng khít chữ nhìn thấy.
   */
  readonly triggerLabelId = computed(() => `${this.inputId()}-trigger-label`);
  readonly listboxId = computed(() => `${this.inputId()}-listbox`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  /**
   * Cỡ đã bỏ bí danh `'md'`.
   *
   * Khai kiểu trả về là `FieldSize` chứ không để TypeScript suy: suy ra sẽ
   * giữ `'md'` trong kiểu hợp dù giá trị không bao giờ là `'md'`, và mọi chỗ
   * tra bảng chuẩn sẽ báo lỗi "Property 'md' does not exist".
   */
  protected readonly resolvedSize = computed<FieldSize>(() => {
    const size = this.size();
    return size === 'md' ? 'base' : size;
  });

  /**
   * Padding trái: 10 khi có icon, 3.5 khi không.
   * Không dùng `[class.ps-3.5]` vì Angular cắt phần sau dấu chấm — nó render
   * ra `ps-3` (12px thay vì 14px).
   */
  /**
   * Đệm trái theo bảng chuẩn, KHÔNG khoá cứng một giá trị cho mọi cỡ.
   *
   * Bản cũ trả `ps-3.5` (14px) cho cả bốn cỡ, trong khi `ol-input` dùng
   * 10/12/14/16px. Đặt `ol-select size="sm"` cạnh `ol-input size="sm"` là
   * lệch 4px, và ở `xl` lệch 2px theo chiều ngược lại.
   *
   * Icon trái và cụm nút phải đều `absolute`, nên khung tự chừa chỗ cho
   * chúng bằng `FIELD_ICON_RESERVE_*`: icon ↔ chữ đúng 8px. Bản cũ `ps-10` /
   * `pe-10` cố định cho mọi cỡ ra 10px ở cỡ base, 14px ở sm (đo 2026-09-29).
   */
  readonly paddingStartClass = computed(() => {
    const size = this.resolvedSize();
    const start = this.leftIcon() ? FIELD_ICON_RESERVE_START[size] : FIELD_PADDING_START[size];
    const padY = this.multiple() ? ` ${multiValuePadY(this.chipsUnderLabel(), size)}` : '';
    const end = this.multipleToggle()
      ? FIELD_SWITCH_ICON_RESERVE_END[size]
      : FIELD_ICON_RESERVE_END[size];
    return `${start} ${end}${padY}`;
  });
  /** Chỉ chip mới cần tránh nhãn nổi — chưa có chip thì placeholder phải đúng tâm như đơn chọn. */
  private readonly chipsUnderLabel = computed(
    () => this.floatingLabel() && this.floatingVariant() === 'outlined' && this.hasValue(),
  );
  /** Icon trái và cụm nút phải nằm ở lề theo cỡ, như `ol-input`. */
  protected readonly leftIconPadClass = computed(() => FIELD_PADDING_START[this.resolvedSize()]);
  protected readonly controlPadClass = computed(() => FIELD_PADDING_END[this.resolvedSize()]);

  private onChange: (val: any) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly destroyRef: DestroyRef;
  private readonly elementRef: ElementRef;
  private readonly overlayContainer: OlOverlayContainer;
  /** Hàm trả panel về chỗ cũ + hàm ngắt theo dõi vị trí. */
  private detachPanel: (() => void) | null = null;
  /** Hàm gỡ khỏi ngăn xếp Escape. `null` khi panel đang đóng. */
  private releaseEscape: (() => void) | null = null;
  private stopTracking: (() => void) | null = null;
  private wasOpen = false;
  private hengio: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.destroyRef = inject(DestroyRef);

    this.elementRef = inject(ElementRef);

    this.overlayContainer = inject(OlOverlayContainer);
    /**
     * Phát `opened`/`closed` từ MỘT chỗ. `isOpen` được `set()` ở nhiều nơi
     * (bấm, gõ, chọn, Escape, bấm ra ngoài) — gọi `emit` tại từng nơi thì
     * chắc chắn sót, và ai thêm nhánh mới cũng sót tiếp.
     */
    effect(() => {
      const open = this.isOpen();
      if (open === this.wasOpen) return;
      this.wasOpen = open;
      if (open) this.opened.emit();
      else this.closed.emit();
    });

    /**
     * Chuyển panel ra `<body>` khi mở, trả về chỗ cũ khi đóng.
     *
     * Dùng `effect` chứ không gọi trong `open()`/`close()`: panel chỉ tồn tại
     * trong DOM khi `@if (isOpen())` đã dựng xong, mà `viewChild` cập nhật
     * SAU khi `isOpen` đổi. Đọc `panel()` ngay trong `open()` sẽ ra
     * `undefined`.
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
      this.releaseEscape ??= this.overlayContainer.register(() => this.close());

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
       * trái) và chữ trợ giúp, và bị kéo cao khi nằm trong hàng flex/grid
       * `stretch` — neo vào host thì panel rơi xuống dưới chữ trợ giúp, cách
       * ô một khoảng trống, hoặc lệch sang mép nhãn trái (BUG-039).
       *
       * `topEdgeEl` = khung ngoài: khi lật lên, panel nằm TRÊN nhãn `top` /
       * hàng nhãn nổi thay vì đè lên chúng. Không dùng host — host có thể bị
       * nơi dùng đặt lại bố cục; khung ngoài luôn bắt đầu ở mép trên nhãn.
       */
      if (!this.stopTracking) {
        this.stopTracking = trackOverlayPosition(this.combobox().nativeElement, el, {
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

  // ── Số đã lọc sạch ───────────────────────────────────────────────
  /**
   * `[minTermLength]="undefined"` (bind vào khoá state chưa có) đè mất giá
   * trị mặc định, và `x < undefined` ra `NaN` — luôn `false`. Cùng lớp lỗi
   * BUG-009, nên mọi input số đều đi qua một hàm lọc.
   */
  private positiveOr(v: unknown, mac: number): number {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? n : mac;
  }

  private readonly safeMinTerm = computed(() => this.positiveOr(this.minTermLength(), 0));
  private readonly safeDebounce = computed(() => this.positiveOr(this.debounceMs(), 0));
  private readonly safeItemHeight = computed(() => this.positiveOr(this.itemHeight(), 40));
  private readonly safeBuffer = computed(() => this.positiveOr(this.bufferAmount(), 4));
  readonly safeMaxSelected = computed(() => this.positiveOr(this.maxSelectedItems(), 0));

  // ── Đọc nhãn / giá trị của một mục ───────────────────────────────
  getItemLabel(item: any): string {
    if (item === null || item === undefined) return '';
    if (typeof item !== 'object') return `${item}`;
    return `${item[this.labelKey()] ?? ''}`;
  }

  getItemValue(item: any): any {
    if (item === null || item === undefined) return item;
    if (typeof item !== 'object') return item;
    const k = this.valueKey();
    return k in item ? item[k] : item;
  }

  private sameValue(a: any, b: any): boolean {
    if (a === b) return true;
    if (a === null || b === null || a === undefined || b === undefined) return false;
    if (typeof a === 'object' && typeof b === 'object') {
      const k = this.valueKey();
      if (a[k] !== undefined && b[k] !== undefined) return a[k] === b[k];
      return JSON.stringify(a) === JSON.stringify(b);
    }
    return false;
  }

  /**
   * Giá trị lưu dạng MẢNG hay dạng đơn. Tách khỏi `multiple()`: với
   * `multipleToggle` thì chế độ đơn cũng lưu mảng. Chỗ nào đọc/ghi KIỂU giá
   * trị dùng cái này; chỗ nào là HÀNH VI đa chọn (chip, giữ panel mở, ẩn mục
   * đã chọn) vẫn dùng `multiple()`.
   */
  readonly arrayValue = computed(() => this.multiple() || this.multipleToggle());

  /**
   * Giá trị đang chọn, LUÔN trả mảng — template chỉ có một đường đọc.
   *
   * CHUỖI RỖNG là CHƯA CHỌN, không phải "đã chọn giá trị rỗng".
   *
   * Bản cũ chỉ loại `null`/`undefined`, nên `signal<string>('')` — cách khởi
   * tạo phổ biến nhất — làm `hasValue()` trả `true`: ô đóng đi vào nhánh "đã
   * có giá trị" rồi vẽ `<span class="truncate"></span>` RỖNG thay vì
   * placeholder. Đo trên `/select` ngày 2026-09-18: **6/26 ô chọn** trống
   * trơn, không chữ không placeholder.
   *
   * `0` và `false` thì KHÔNG loại — chúng là giá trị chọn được hợp lệ (mã
   * lớp 0, cờ bật/tắt). Chỉ `''` mới mơ hồ, và quy ước của các ô nhập là
   * chuỗi rỗng nghĩa là trống.
   */
  readonly selectedValues = computed<any[]>(() => {
    const v = this.value();
    if (this.arrayValue()) return Array.isArray(v) ? v : [];
    return isEmptyValue(v) ? [] : [v];
  });

  isSelected(item: any): boolean {
    const val = this.getItemValue(item);
    return this.selectedValues().some((v) => this.sameValue(v, val));
  }

  /** Nhãn hiển thị cho một giá trị — tra ngược trong `options`. */
  getDisplayLabel(val: any): string {
    const found = this.options().find((o) => this.sameValue(this.getItemValue(o), val));
    if (found) return this.getItemLabel(found);
    if (val === null || val === undefined) return '';
    if (typeof val === 'object') {
      try {
        return JSON.stringify(val);
      } catch {
        return '';
      }
    }
    return `${val}`;
  }

  /** Nhãn của ô khi đơn chọn: có giá trị thì hiện nhãn, không thì để trống. */
  readonly singleLabel = computed(() => {
    if (this.multiple()) return '';
    const v = this.selectedValues()[0];
    return v === undefined ? '' : this.getDisplayLabel(v);
  });

  readonly hasValue = computed(() => this.selectedValues().length > 0);

  /**
   * Mục dữ liệu đang chọn ở chế độ ĐƠN chọn — để ô đóng vẽ được phần đầu
   * (`icon`/`prefix`) chứ không chỉ có chữ.
   *
   * Trả `null` khi đa chọn: ở đó mỗi giá trị đã thành một chip riêng, phần
   * đầu vẽ trên từng chip chứ không vẽ một lần cho cả ô.
   */
  readonly selectedItem = computed(() => {
    if (this.multiple()) return null;
    const v = this.selectedValues()[0];
    if (v === undefined) return null;
    return this.options().find((o) => this.sameValue(this.getItemValue(o), v)) ?? null;
  });

  /** Mục dữ liệu ứng với một giá trị — để chip đa chọn lấy `icon`/`prefix`. */
  optionOf(val: any): SelectOption | null {
    return this.options().find((o) => this.sameValue(this.getItemValue(o), val)) ?? null;
  }

  /** Mục này có phần đầu (icon hoặc chữ) để vẽ không. */
  hasPrefix(item: SelectOption | null | undefined): boolean {
    return !!(item?.icon || item?.prefix);
  }

  /**
   * Có mục nào xoá được không — nút "xoá tất cả" neo vào đây chứ không vào
   * `hasValue()`. Khi mọi mục đã chọn đều `locked`, nút hiện mà bấm không làm
   * gì: nút chết còn khó hiểu hơn là không có nút.
   */
  readonly hasClearable = computed(() => this.selectedValues().some((v) => !this.isLocked(v)));

  /**
   * Có gì để nút xoá dọn hay không — mục đã chọn HOẶC chữ đang gõ ở ô tìm.
   *
   * `hasClearable()` chỉ nhìn mục đã chọn, nên gõ vào ô tìm mà chưa chọn gì
   * thì không có nút — người dùng gõ sai phải xoá từng ký tự. Đo /select: gõ
   * "to" vào ô tìm, số nút xoá vẫn 0.
   *
   * Nút dọn cả hai thứ (`clear()` đã gọi `searchQuery.set('')`), nên điều
   * kiện hiện phải nhìn cả hai.
   *
   * Tên `hasContent` dùng CHUNG với `ol-datepicker` và `ol-date-range-picker`
   * — cùng một khái niệm thì cùng một tên, để người đọc mã không phải nhớ ba
   * cách gọi cho một thứ.
   */
  readonly hasContent = computed(
    () => this.hasClearable() || (this.searchQuery() ?? '').trim().length > 0,
  );

  /**
   * Có hiện lối tạo mục mới không.
   *
   * Đòi chữ đang gõ KHÔNG trùng nhãn nào đã có (so không phân biệt hoa
   * thường): còn mục khớp thì người dùng nên chọn mục đó, hiện thêm nút "tạo
   * mới" cùng tên chỉ làm họ tạo ra bản trùng.
   */
  readonly canCreate = computed(() => {
    if (!this.allowCreate()) return false;
    const q = (this.searchQuery() ?? '').trim();
    if (!q) return false;
    const thuong = q.toLowerCase();
    return !this.options().some(
      (o) => (this.getItemLabel(o) ?? '').trim().toLowerCase() === thuong,
    );
  });

  /** Chữ trên nút tạo mới, đã thay `{term}`. */
  readonly createLabel = computed(() =>
    this.createText().replace('{term}', (this.searchQuery() ?? '').trim()),
  );

  /**
   * Tạo một mục từ chữ đang gõ rồi chọn luôn.
   *
   * KHÔNG tự thêm vào `options` — mảng đó thuộc về nơi gọi, component ghi vào
   * là sửa dữ liệu của người khác. Chỉ đặt giá trị và phát `added`; nơi gọi
   * nghe `added` rồi tự quyết có đưa vào danh sách hay không.
   */
  createOption(): void {
    if (!this.canCreate() || this.disabled() || this.readonly()) return;
    const val = (this.searchQuery() ?? '').trim();

    if (this.multiple()) {
      if (this.selectedValues().some((v) => this.sameValue(v, val))) return;
      const { kept, dropped } = this.makeRoomFor(val);
      const limit = this.safeMaxSelected();
      if (limit > 0 && kept.length >= limit) return;
      this.setValue([...kept, val]);
      dropped.forEach((v) => this.removed.emit(v));
    } else {
      this.setValue(this.arrayValue() ? [val] : val);
    }
    this.added.emit(val);
    this.searchQuery.set('');
    if (this.shouldClose()) this.closeAfterPick();
  }

  // ── Lọc ──────────────────────────────────────────────────────────
  readonly waitingForTerm = computed(
    () => this.remoteSearch() && (this.searchQuery() ?? '').trim().length < this.safeMinTerm(),
  );

  readonly filteredOptions = computed(() => {
    let list = this.options() || [];

    // Ẩn mục đã chọn — chỉ có nghĩa khi đa chọn, đơn chọn mà ẩn thì ô rỗng
    // ngay sau khi chọn, người dùng tưởng mất dữ liệu.
    if (this.hideSelected() && this.multiple()) {
      list = list.filter((o) => !this.isSelected(o));
    }

    // LỌC TỪ XA: nơi gọi đã lọc rồi. Lọc lại ở đây cắt mất kết quả hợp lệ —
    // ví dụ tìm theo mã học sinh trong khi nhãn hiện tên.
    if (this.remoteSearch()) {
      return this.waitingForTerm() ? [] : list;
    }

    const q = (this.searchQuery() ?? '').trim();
    if (!q) return list;
    const fn = this.searchFn();
    if (fn) return list.filter((o) => fn(o, q));
    // Không dấu + theo từ: "dang" ra "Đặng", "10 ly hoa" ra "10 LÝ - HÓA",
    // "12 sn" ra "12 SONG NGỮ" — xem `matchesSearch`.
    return list.filter(
      (o) => matchesSearch(this.getItemLabel(o), q) || matchesSearch(`${o?.['subLabel'] ?? ''}`, q),
    );
  });

  /**
   * Danh sách PHẲNG gồm tiêu đề nhóm xen giữa các mục.
   *
   * Phẳng chứ không lồng hai vòng lặp: `activeIndex` và id của mục đều đánh
   * theo chỉ số phẳng; lồng vào thì `$index` reset mỗi nhóm và điều hướng bàn
   * phím sai hết. Cùng lý do đã ghi ở `ol-autocomplete`.
   */
  readonly rows = computed<FlatRow[]>(() => {
    const list = this.filteredOptions();
    const groupKey = this.groupBy();
    const out: FlatRow[] = [];
    let index = 0;
    let prevGroup: string | null = null;

    for (const item of list) {
      if (groupKey) {
        const label = `${item?.[groupKey] ?? ''}`;
        if (label && label !== prevGroup) {
          // `isFirstGroup` để template biết có kẻ đường ngăn phía trên hay không:
          // nhóm ĐẦU không có gì ở trên để ngăn, kẻ vào là thừa một vạch sát
          // mép panel. Tính ở đây chứ không dùng `$first` của `@for` — khi
          // `virtualScroll` bật, `$first` là dòng đầu của KHUNG NHÌN chứ không
          // phải của cả danh sách.
          out.push({ kind: 'group', label, index: -1, isFirstGroup: prevGroup === null });
          prevGroup = label;
        }
      }
      out.push({ kind: 'option', label: this.getItemLabel(item), item, index: index++ });
    }
    return out;
  });

  /** Chỉ các dòng CHỌN ĐƯỢC — bàn phím chạy trên danh sách này. */
  readonly selectableItems = computed(() => this.filteredOptions());

  /**
   * Chỉ số của mục ĐANG CHỌN trong danh sách đã lọc — điểm nhảy tới khi mở
   * panel. CHƯA CHỌN GÌ thì trả `-1`: không mục nào được đánh dấu.
   *
   * Bản trước trả `0` cho ca chưa chọn, nên mở dropdown ra là option đầu đã có
   * nền xám đặc trong khi `aria-selected="false"` — người dùng NHÌN thấy "đã
   * chọn Toán" còn trình đọc màn hình NGHE "chưa chọn gì". Nặng hơn: bấm Enter
   * ngay lúc đó là **chọn nhầm option đầu**. Đo /select: 5/5 ô chưa chọn đều
   * dính (BUG-021).
   *
   * Đây đúng là hậu quả mà chú thích của `open()` từng cảnh báo cho ca ĐÃ có giá
   * trị — bản sửa đó chữa nửa trên mà giữ nguyên nửa dưới.
   *
   * Đa chọn: lấy mục chọn ĐẦU TIÊN còn nhìn thấy. `hideSelected` ẩn hết mục
   * đã chọn nên ở đó luôn rơi về 0 — đúng, vì không còn mục nào để nhảy tới.
   */
  private selectedOptionIndex(): number {
    const ds = this.selectableItems();
    if (!ds.length) return -1;
    const selected = this.selectedValues();
    if (!selected.length) return -1;
    const i = ds.findIndex((item) =>
      selected.some((v) => this.sameValue(v, this.getItemValue(item))),
    );
    return i >= 0 ? i : 0;
  }

  // ── Cuộn ảo ──────────────────────────────────────────────────────
  /**
   * Khoảng dòng thật sự được vẽ. Nguyên lý lấy từ `ng-select`:
   * `scrollTop / itemHeight` cho mục đầu trong tầm nhìn, cộng thêm số dòng
   * lọt màn hình và vùng đệm hai đầu.
   *
   * Tắt `virtualScroll` thì trả trọn danh sách — không có nhánh thứ hai nào
   * trong template.
   */
  readonly viewport = computed(() => {
    const all = this.rows();
    if (!this.virtualScroll()) return { rows: all, padTop: 0, padBottom: 0 };

    const h = this.safeItemHeight();
    const buf = this.safeBuffer();
    const visibleCount = Math.ceil(this.panelHeight() / h);
    const rawStart = Math.floor(this.scrollTop() / h);

    const start = Math.max(0, rawStart - buf);
    const end = Math.min(all.length, rawStart + visibleCount + buf);

    return {
      rows: all.slice(start, end),
      // Đệm giả để thanh cuộn dài đúng như khi vẽ hết.
      padTop: start * h,
      padBottom: Math.max(0, (all.length - end) * h),
    };
  });

  onPanelScroll(e: Event): void {
    if (!this.virtualScroll()) return;
    const el = e.target as HTMLElement;
    this.scrollTop.set(el.scrollTop);
    this.panelHeight.set(el.clientHeight);
  }

  // ── Mở / đóng ────────────────────────────────────────────────────
  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent): void {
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
    const path = e.composedPath();
    const panelEl = this.panel()?.nativeElement;
    const clickedInside =
      path.includes(this.elementRef.nativeElement) || (!!panelEl && path.includes(panelEl));
    if (!clickedInside) {
      this.close();
    }
  }

  toggle(): void {
    if (this.disabled() || this.readonly()) return;
    this.isOpen() ? this.close() : this.open();
  }

  open(): void {
    if (this.disabled() || this.readonly()) return;
    this.isOpen.set(true);

    // Mở panel thì nhảy tới MỤC ĐANG CHỌN, không phải mục đầu.
    //
    // Bản cũ luôn đặt `0`, nên đang chọn "Hoá học" mà mở ra lại thấy "Toán
    // học" tô sáng — người dùng tưởng mình đang ở mục đó, bấm Enter là chọn
    // nhầm. Đo trên `/select` ngày 2026-09-18: chọn "Hoá học" rồi mở lại,
    // nền xám nằm ở "Toán học" trong khi dấu ✓ ở "Hoá học".
    //
    // Đa chọn thì nhảy tới mục chọn ĐẦU TIÊN; chưa chọn gì thì về mục đầu.
    this.activeIndex.set(this.selectedOptionIndex());

    // Đưa focus vào ô tìm ở CẢ HAI lối, không thì người dùng gõ mà chữ không
    // vào đâu cả. Chú thích cũ ghi lối `'inline'` "không cần vì ô nhập thay
    // chỗ nhãn ngay trên phần tử đang focus" — sai: ô nhập là phần tử RIÊNG
    // bên trong combobox, focus ở lại `div`. Đo 2026-09-29 trên /select: bấm
    // mở rồi gõ "van", danh sách vẫn đủ 12 mục. Phím ↑↓/Enter/Esc từ ô tìm
    // nổi bọt lên `(keydown)` của combobox nên vẫn chạy.
    //
    // `setTimeout` vì `@if (isOpen())` chưa dựng xong DOM ở thời điểm này —
    // `viewChild` còn trả `undefined`.
    if (this.searchable()) {
      setTimeout(() =>
        (this.searchPosition() === 'panel'
          ? this.oTimPanel()
          : this.inlineSearch()
        )?.nativeElement?.focus(),
      );
    }

    // Kéo mục đang chọn vào TẦM NHÌN. Đánh dấu thôi chưa đủ: danh sách dài
    // thì mục đó nằm ngoài khung, người dùng vẫn thấy đầu danh sách.
    // `setTimeout` vì `@if (isOpen())` chưa dựng xong panel ở thời điểm này.
    const i = this.activeIndex();
    if (i >= 0) setTimeout(() => this.scrollToOption(i));
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.searchQuery.set('');
    this.onTouched();
  }

  /**
   * @deprecated Dùng `open()`. Giữ lại vì `@edmicro/olkit` đã publish lên npm
   * công khai — bỏ phương thức công khai là breaking change cho consumer mà
   * repo này không đo được. Theo đúng nếp `@deprecated` ở `variant` của
   * `ol-pagination` và `onPageSizeChangeEvent`.
   */
  mo(): void {
    this.open();
  }

  /** @deprecated Dùng `close()`. Cùng lý do với `mo()`. */
  dong(): void {
    this.close();
  }

  // ── Tìm kiếm ─────────────────────────────────────────────────────
  onSearchInput(val: string): void {
    this.searchQuery.set(val);
    this.activeIndex.set(0);
    this.scrollTop.set(0);
    this.emitSearch(val);
  }

  /**
   * Phát `search` có GỠ NẢY. Gõ "nguyễn văn a" là 12 phím — không gỡ nảy thì
   * 12 lượt gọi API, mà chỉ lượt cuối có ích.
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

  // ── Chọn ─────────────────────────────────────────────────────────
  /** Đơn chọn đóng sau khi chọn, đa chọn thì không — trừ khi nơi gọi chốt khác. */
  private shouldClose(): boolean {
    const chot = this.closeOnSelect();
    return chot === null ? !this.multiple() : chot;
  }

  selectItem(item: any): void {
    if (item?.disabled || this.disabled() || this.readonly()) return;
    const val = this.getItemValue(item);

    if (this.multiple()) {
      const current = [...this.selectedValues()];
      const idx = current.findIndex((v) => this.sameValue(v, val));
      // Giá trị đang trộn mục rỗng với mục thường (so với `val`) → luật loại
      // trừ thắng, lượt bấm này KHÔNG bỏ chọn: `[null, 'a']` + 'a' → `['a']`.
      const exclusive = current.some((v) => isEmptyValue(v) !== isEmptyValue(val));

      if (idx >= 0 && !exclusive) {
        // Bấm lại mục ĐÃ chọn là bỏ chọn — nhưng mục khoá thì không. Thiếu
        // nhánh này thì `locked` chỉ chặn được chip, người dùng vẫn bấm vào
        // dòng trong danh sách để gỡ.
        if (item?.['locked']) return;
        current.splice(idx, 1);
        this.setValue(current);
        this.removed.emit(val);
      } else {
        const { kept, dropped } = this.makeRoomFor(val);
        const adding = idx < 0;
        // Chạm trần thì KHÔNG thêm và cũng không phát sự kiện — nơi gọi không
        // phải tự kiểm lại. Chỉ xét khi thêm: không thêm thì mảng chỉ ngắn đi.
        const limit = this.safeMaxSelected();
        if (adding && limit > 0 && kept.length >= limit) return;
        this.setValue(adding ? [...kept, val] : kept);
        dropped.forEach((v) => this.removed.emit(v));
        if (adding) this.added.emit(val);
      }
    } else {
      this.setValue(this.arrayValue() ? [val] : val);
      this.added.emit(val);
    }

    if (this.shouldClose()) this.closeAfterPick();
    else this.searchQuery.set('');
  }

  /**
   * Đa chọn: mục giá trị rỗng (thường là "Tất cả") LOẠI TRỪ các mục khác, để
   * giao diện không bao giờ sinh ra `[null, 102]`. Chọn mục rỗng → bỏ mọi mục
   * khác; chọn mục thường → bỏ mục rỗng. Thắng cả `locked`: giữ mục khoá thì
   * lại ra giá trị trộn `['a', null]`.
   *
   * Chỉ áp cho lượt chọn của người dùng — `writeValue` vẫn nhận nguyên giá trị
   * form ghi vào.
   */
  private makeRoomFor(val: any): { kept: any[]; dropped: any[] } {
    const kept: any[] = [];
    const dropped: any[] = [];
    const emptyPick = isEmptyValue(val);
    for (const v of this.selectedValues()) {
      const clashes = emptyPick ? !this.sameValue(v, val) : isEmptyValue(v);
      (clashes ? dropped : kept).push(v);
    }
    return { kept, dropped };
  }

  /**
   * Đóng panel SAU KHI CHỌN và trả focus về combobox nếu focus đang lạc.
   *
   * Vì sao cần: panel treo ở `<body>` (`appendTo="body"`), ngoài combobox.
   * Focus mà nằm trong panel (ô tìm `searchPosition="panel"`, nút "tạo mới")
   * hay trong ô tìm `inline` thì `close()` gỡ phần tử đó khỏi DOM và focus
   * rơi về `<body>`; trình duyệt cũng đẩy về `<body>` khi nhấn chuột vào
   * dòng không có `tabindex`. Khi đó Tab kế tiếp chạy từ cuối trang — trong
   * `ol-dropdown` là focus THOÁT khỏi dropdown. Đo trên Chrome: chọn bằng
   * chuột → `activeElement` là `<body>`; chọn bằng phím → combobox.
   *
   * Phải đọc `activeElement` TRƯỚC `close()`: đóng xong panel bị gỡ, không
   * còn biết focus từng ở trong panel hay không.
   *
   * Chỉ chạy ở nhánh chọn/tạo — KHÔNG đặt vào `close()`: đóng vì bấm ra
   * ngoài hay Tab đi chỗ khác thì focus đã đi đúng chỗ người dùng muốn,
   * kéo về combobox là cướp focus.
   */
  private closeAfterPick(): void {
    const ownerDocument = (this.elementRef.nativeElement as HTMLElement).ownerDocument;
    const active = ownerDocument?.activeElement ?? null;
    const comboEl = this.combobox()?.nativeElement;
    const panelEl = this.panel()?.nativeElement;
    const focusLost =
      !active ||
      active === ownerDocument.body ||
      (!!panelEl && panelEl.contains(active)) ||
      (!!comboEl && comboEl !== active && comboEl.contains(active));

    this.close();

    if (focusLost) comboEl?.focus();
  }

  /**
   * Mục này có bị khoá không gỡ không.
   *
   * Chặn ở ĐÂY chứ không chỉ ẩn nút × trong template: Backspace cũng gọi
   * `removeValue`, ẩn nút mà không chặn hàm thì gõ Backspace vẫn gỡ được —
   * khoá chỉ có tác dụng với chuột.
   */
  isLocked(val: any): boolean {
    const found = this.options().find((o) => this.sameValue(this.getItemValue(o), val));
    return !!found?.['locked'];
  }

  removeValue(val: any, e: Event): void {
    e.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    if (this.isLocked(val)) return;
    const con = this.selectedValues().filter((v) => !this.sameValue(v, val));
    this.setValue(this.arrayValue() ? con : null);
    this.removed.emit(val);
  }

  clear(e: Event): void {
    e.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    // GIỮ LẠI mục khoá — nút "xoá tất cả" mà gỡ được chúng thì `locked` vô
    // nghĩa, người dùng chỉ cần bấm một nút là lách qua.
    const keep = this.multiple() ? this.selectedValues().filter((v) => this.isLocked(v)) : [];
    this.setValue(this.arrayValue() ? keep : null);
    this.searchQuery.set('');
    this.cleared.emit();
  }

  /**
   * Công tắc "Chọn nhiều" trong ô: lật `multiple`. Giá trị vẫn là MẢNG ở cả
   * hai chiều (`multipleToggle` bật thì chế độ đơn cũng lưu mảng) — bật: giữ
   * nguyên mảng; tắt: chỉ giữ mục ĐẦU (`[a, b]` → `[a]`, `[]` → `[]`).
   *
   * Chỉ chạy từ cú bấm của người dùng, không đặt trong `effect`: chuẩn hoá ở
   * effect là phát `onChange` mỗi khi nơi gọi đổi `[multiple]` từ code.
   *
   * KHÔNG đóng panel ở cả hai chiều — người dùng cần thấy chế độ đã đổi. Ở chế
   * độ đơn, lần chọn kế tiếp tự đóng vì `shouldClose()` theo `multiple()`.
   */
  toggleMultiple(): void {
    if (this.disabled() || this.readonly()) return;
    const next = !this.multiple();
    // Đọc TRƯỚC khi lật: `selectedValues()` diễn giải `value` theo `arrayValue()`.
    const current = this.selectedValues();
    this.multiple.set(next);
    if (this.multipleToggle()) {
      this.setValue(next ? [...current] : current.slice(0, 1));
    } else {
      this.setValue(next ? [...current] : (current[0] ?? null));
    }
  }

  private setValue(v: any): void {
    this.value.set(v);
    this.onChange(v);
    this.onTouched();
    this.selectionChange.emit(v);
  }

  // ── Bàn phím ─────────────────────────────────────────────────────
  onKeyDown(e: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    // ⌘/Ctrl + Enter là phím gửi biểu mẫu: để nổi bọt lên nơi dùng, không mở danh sách.
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) return;
    // Enter/Space trên công tắc là để nút tự kích hoạt (→ `click` → lật chế độ).
    // Không chặn ở đây thì nhánh Enter/Space dưới `preventDefault` + mở panel.
    if ((e.key === 'Enter' || e.key === ' ') && this.isMultipleSwitch(e.target)) return;
    const ds = this.selectableItems();

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!this.isOpen()) return this.open();
        this.moveActive(1, ds.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!this.isOpen()) return this.open();
        this.moveActive(-1, ds.length);
        break;
      case 'Enter':
        if (!this.isOpen()) {
          e.preventDefault();
          return this.open();
        }
        e.preventDefault();
        {
          const item = ds[this.activeIndex()];
          if (item) this.selectItem(item);
          // Không mục nào khớp mà `allowCreate` bật thì Enter tạo mục mới.
          // Đặt SAU nhánh chọn: còn mục khớp thì Enter phải chọn mục đó, tạo
          // mới chỉ là đường lui khi lọc ra rỗng.
          else if (this.canCreate()) this.createOption();
        }
        break;
      case 'Escape':
        if (this.isOpen()) {
          e.preventDefault();
          this.close();
        }
        break;
      case 'Backspace':
        // Ô tìm còn chữ thì Backspace là xoá chữ, không phải gỡ thẻ.
        if (this.multiple() && !this.searchQuery() && this.selectedValues().length) {
          const last = this.selectedValues()[this.selectedValues().length - 1];
          this.removeValue(last, e);
        }
        break;
      case ' ':
        // Space MỞ danh sách chỉ khi KHÔNG tìm kiếm được — nếu không thì nó là
        // một ký tự hợp lệ trong từ khoá.
        if (!this.isOpen() && !this.searchable()) {
          e.preventDefault();
          this.open();
        }
        break;
    }
  }

  private isMultipleSwitch(target: EventTarget | null): boolean {
    return target instanceof Element && target.hasAttribute('data-ol-multiple-toggle');
  }

  /** Chuột rê tới mục nào thì đánh dấu mục đó, dùng chung một nền với bàn phím. */
  protected highlight(i: number): void {
    if (this.activeIndex() !== i && !this.selectableItems()[i]?.disabled) this.activeIndex.set(i);
  }

  private moveActive(step: 1 | -1, total: number): void {
    if (!total) return;
    let i = this.activeIndex();
    // Chưa có mục nào đánh dấu (`-1`): ArrowDown về mục ĐẦU, ArrowUp về mục
    // CUỐI. Không chuẩn hoá thì công thức `(i + step + total) % total` cho
    // ArrowUp ra `total - 2` — tính thật với total=5 ra 3 (đúng phải là 4), với
    // total=8 ra 6 (đúng phải là 7). Tức là bỏ qua mục cuối.
    if (i < 0) i = step === 1 ? -1 : 0;
    // Vòng qua mục bị vô hiệu, dừng khi quay đủ một vòng để không lặp vô tận.
    for (let d = 0; d < total; d++) {
      i = (i + step + total) % total;
      if (!this.selectableItems()[i]?.disabled) break;
    }
    this.activeIndex.set(i);
    this.scrollToOption(i);
  }

  /**
   * Kéo mục đang đánh dấu vào tầm nhìn.
   *
   * Cuộn ảo thì KHÔNG dùng `scrollIntoView` được — mục có thể chưa được vẽ.
   * Tính thẳng `index * itemHeight` mới đúng.
   */
  private scrollToOption(i: number): void {
    // Vùng cuộn là thẻ `role="listbox"`, KHÔNG phải hộp bọc `#panel` — hộp bọc
    // có `overflow: hidden` nên `scrollTop` của nó luôn bằng 0.
    const el = this.listboxRef()?.nativeElement;
    if (!el) return;

    if (this.virtualScroll()) {
      const h = this.safeItemHeight();
      const rowIndex = this.rows().findIndex((r) => r.kind === 'option' && r.index === i);
      if (rowIndex < 0) return;
      const top = rowIndex * h;
      if (top < el.scrollTop) el.scrollTop = top;
      else if (top + h > el.scrollTop + el.clientHeight) el.scrollTop = top + h - el.clientHeight;
      return;
    }

    const optionEl = el.querySelector(`[data-option-index="${i}"]`) as HTMLElement | null;
    // jsdom KHÔNG cài `scrollIntoView` — kiểm kiểu hàm chứ không bọc `try`,
    // vì `try` sẽ nuốt luôn lỗi thật trên trình duyệt.
    if (typeof optionEl?.scrollIntoView === 'function')
      optionEl.scrollIntoView({ block: 'nearest' });
  }

  optionId(i: number): string {
    return `${this.listboxId()}-option-${i}`;
  }

  readonly activeOptionId = computed(() => {
    const i = this.activeIndex();
    return i >= 0 ? this.optionId(i) : null;
  });

  // ── ControlValueAccessor ─────────────────────────────────────────
  /**
   * Có `multipleToggle` thì giá trị luôn là mảng — nhận cả giá trị trần cho
   * dễ dùng: `'a'` → `['a']`, `null`/`undefined`/`''` → `[]`. Mảng thì giữ
   * nguyên từng mục (kể cả `null` — mục "Tất cả" chọn được), chế độ đơn chỉ
   * cắt còn tối đa một (`[null, 'a']` → `[null]`). Chỉ áp khi có công tắc:
   * `multiple` thường giữ đúng hành vi cũ.
   */
  writeValue(val: any): void {
    if (this.multipleToggle()) {
      if (!Array.isArray(val)) val = isEmptyValue(val) ? [] : [val];
      else if (!this.multiple()) val = val.slice(0, 1);
    }
    this.value.set(val);
  }

  registerOnChange(fn: (val: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
