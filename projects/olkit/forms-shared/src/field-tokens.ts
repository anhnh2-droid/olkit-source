/**
 * Bảng chuẩn kích thước và trạng thái cho MỌI ô nhập của thư viện.
 *
 * ## Vì sao cần
 *
 * Chín component họ form từng tự khai kích thước riêng, và chúng trôi khỏi
 * nhau. Đo ngày 2026-09-23 trên chín component:
 *
 *   thiếu cỡ `xl`   3 component  (select · autocomplete · input-counter)
 *   nền sai          3 component  (autocomplete · timepicker · datepicker)
 *   viền sai         5 component
 *   đệm ngang lệch   2px ở cả ba cỡ đầu (datepicker so với input)
 *   cỡ chữ `sm` lệch 2px (14px vs 12px)
 *
 * Nền và viền lệch **chỉ lộ ở chế độ tối**: sáng thì `--bg-secondary` và
 * `--bg-secondary-medium` cùng ra `#f9fafb`, tối thì `gray-950` vs `gray-800`.
 * Nên lỗi sống rất lâu — người dựng nhìn chế độ sáng, thấy giống hệt nhau.
 *
 * Đọc từ đây thì thêm ô nhập mới cũng tự khớp, và đổi thang chỉ sửa một chỗ.
 *
 * ## Không gộp chiều cao với đệm ngang
 *
 * Hai thứ tách riêng vì component có icon cần `ps-*` thay `px-*`. Gộp lại thì
 * mỗi component phải cắt chuỗi ra để bỏ phần đệm — dễ sai hơn là ghép vào.
 */

/** Bốn cỡ của họ form. Trùng `InputSize`, `SelectSize`, `DatepickerSize`. */
export type FieldSize = 'sm' | 'base' | 'lg' | 'xl';

/** Ba trạng thái hiển thị. */
export type FieldState = 'default' | 'error' | 'success';

/**
 * Chiều cao theo cỡ — **cố định bằng `h-*`**, không suy từ `py-*`.
 *
 * Suy từ đệm dọc thì chiều cao phụ thuộc `line-height` của cỡ chữ và không
 * bao giờ khớp thang chung. Đo trước khi chuẩn hoá: datepicker ra 34/42/54
 * trong khi input ra 36/40/48 — đặt cạnh nhau là so le ngay, nặng nhất ở `lg`.
 *
 * `xl` (52px) là cỡ mới nhất; ba component còn thiếu nó sẽ so le 12px khi đặt
 * cạnh một `ol-input size="xl"`.
 */
export const FIELD_HEIGHT: Record<FieldSize, string> = {
  sm: 'h-9',
  base: 'h-10',
  lg: 'h-12',
  xl: 'h-13',
};

/**
 * Chiều cao TỐI THIỂU — cho component cao theo nội dung.
 *
 * `ol-select` nhiều lựa chọn, `ol-tag-input` nhiều thẻ: chúng phải giãn ra khi
 * nội dung xuống dòng, nên `h-*` cố định sẽ cắt mất. Giá trị bằng đúng
 * `FIELD_HEIGHT` để một dòng vẫn cao bằng các ô khác.
 */
export const FIELD_MIN_HEIGHT: Record<FieldSize, string> = {
  sm: 'min-h-9',
  base: 'min-h-10',
  lg: 'min-h-12',
  xl: 'min-h-13',
};

/**
 * Đệm ngang theo Figma `ol-input`: sm 10px · base 12px · lg 14px · xl 16px.
 *
 * KHÔNG dùng `[class.px-2.5]` trên template: Angular cắt phần sau dấu chấm
 * nên nó render ra `px-2`, lệch 2px so với thiết kế. Phải gom vào một chuỗi.
 */
export const FIELD_PADDING_X: Record<FieldSize, string> = {
  sm: 'px-2.5',
  base: 'px-3',
  lg: 'px-3.5',
  xl: 'px-4',
};

/**
 * `FIELD_PADDING_X` tách hai đầu — cho ô có icon: phần tử ĐẦU TIÊN trong khung
 * (icon hoặc ô gõ) nhận lề đầu, phần tử CUỐI nhận lề cuối, ở giữa chỉ còn
 * `FIELD_ICON_GAP`.
 */
export const FIELD_PADDING_START: Record<FieldSize, string> = {
  sm: 'ps-2.5',
  base: 'ps-3',
  lg: 'ps-3.5',
  xl: 'ps-4',
};
export const FIELD_PADDING_END: Record<FieldSize, string> = {
  sm: 'pe-2.5',
  base: 'pe-3',
  lg: 'pe-3.5',
  xl: 'pe-4',
};

/**
 * Icon ↔ chữ trong khung: 8px, mọi cỡ — Figma `ol-input` (1149:46826) và
 * `ol-timepicker` (1149:52243) đều `itemSpacing: 8`.
 *
 * Chỉ một nguồn tạo khoảng này. Bản cũ của `ol-input` có cả `gap-2` ở khung
 * lẫn `ps-2.5`/`pe-2.5` ở ô gõ → icon cách chữ 18px (đo 2026-09-29).
 */
export const FIELD_ICON_GAP = 'gap-2';

/**
 * Đệm dọc của khung CHỌN NHIỀU (chip cao 24px).
 *
 * Mặc định `py-1` — ĐỐI XỨNG, nên placeholder / ô gõ / chip nằm đúng tâm
 * khung như ô đơn chọn. Nhãn nổi đo vị trí nằm yên từ placeholder, nên đệm
 * lệch ở đây là nhãn nằm yên lệch theo (bản cũ đẩy cả placeholder khi chưa
 * có chip → nhãn thấp 3px ở mọi cỡ).
 *
 * `chipsUnderLabel`: ĐANG CÓ CHIP dưới nhãn nổi Bordered. Nhãn vắt qua viền
 * trên, lấn vào khung ~10px — chip phải cách mép trên 10px (đo 2026-09-29:
 * `py-1` đè 3px, 32/96 ô):
 * - sm/base: không đủ chỗ cho 10px hai đầu → `pt-2.5 pb-1`. Một dòng base
 *   vẫn 40px (1 + 10 + 24 + 4 + 1); sm buộc giãn 36 → 40px.
 * - lg/xl: `py-2.5` vừa trong 48/52px → chip vẫn đúng tâm, và khi xuống
 *   dòng thì dòng đầu vẫn tránh nhãn.
 *
 * `size` mặc định `'base'` để host chưa truyền cỡ giữ nguyên chuỗi cũ.
 */
export function multiValuePadY(chipsUnderLabel: boolean, size: FieldSize = 'base'): string {
  return chipsUnderLabel ? MULTI_VALUE_LABEL_CLEARANCE[size] : 'py-1';
}
const MULTI_VALUE_LABEL_CLEARANCE: Record<FieldSize, string> = {
  sm: 'pt-2.5 pb-1',
  base: 'pt-2.5 pb-1',
  lg: 'py-2.5',
  xl: 'py-2.5',
};

/**
 * Chỗ dành cho icon 16px nằm `absolute` ở đầu/cuối khung: lề cỡ + 16px +
 * `FIELD_ICON_GAP` 8px. Dùng khi icon ra khỏi luồng (select, autocomplete
 * chọn nhiều) nên khung phải tự chừa chỗ.
 */
export const FIELD_ICON_RESERVE_START: Record<FieldSize, string> = {
  sm: 'ps-8.5',
  base: 'ps-9',
  lg: 'ps-9.5',
  xl: 'ps-10',
};
export const FIELD_ICON_RESERVE_END: Record<FieldSize, string> = {
  sm: 'pe-8.5',
  base: 'pe-9',
  lg: 'pe-9.5',
  xl: 'pe-10',
};

/** Chỗ cho nút xoá 14px (`close` cỡ xs) nằm `absolute` cuối ô: lề cỡ + 14 + 8. */
export const FIELD_CLEAR_RESERVE_END: Record<FieldSize, string> = {
  sm: 'pe-8',
  base: 'pe-8.5',
  lg: 'pe-9',
  xl: 'pe-9.5',
};

/**
 * Như `FIELD_ICON_RESERVE_END` nhưng cụm cuối ô có thêm nút icon công tắc
 * 16px (`size-4`) đứng trước icon 16px: lề cỡ + 16 + 8 + 16 + 8 = 58 / 60 /
 * 62 / 64.
 */
export const FIELD_SWITCH_ICON_RESERVE_END: Record<FieldSize, string> = {
  sm: 'pe-14.5',
  base: 'pe-15',
  lg: 'pe-15.5',
  xl: 'pe-16',
};

/**
 * Như `FIELD_ICON_RESERVE_START` nhưng cho icon lịch của datepicker, vốn to
 * theo cỡ ô (14 / 16 / 20 / 20px): lề cỡ + icon + 8px = 32 / 36 / 42 / 44.
 */
export const PICKER_ICON_RESERVE_START: Record<FieldSize, string> = {
  sm: 'ps-8',
  base: 'ps-9',
  lg: 'ps-10.5',
  xl: 'ps-11',
};

/**
 * Cỡ chữ theo cỡ ô.
 *
 * `sm` là **14px** (`text-sm`), không phải 12px. Datepicker từng dùng
 * `text-xs` nên chữ trong ô nhỏ hơn hẳn các ô cùng hàng.
 */
export const FIELD_TEXT: Record<FieldSize, string> = {
  sm: 'text-sm',
  base: 'text-sm',
  lg: 'text-base',
  xl: 'text-base',
};

/**
 * Nền · viền · vòng focus theo trạng thái.
 *
 * Dùng `-medium` cho cả nền lẫn viền ở trạng thái thường. Hai tên gần giống
 * nhau (`bg-neutral-secondary` vs `bg-neutral-secondary-medium`) nhưng **khác
 * hẳn ở chế độ tối**, nên nhầm một chữ là ô đó lệch màu mà chế độ sáng không
 * lộ ra.
 *
 * Dùng `focus-within:` chứ không `focus:`: viền nằm trên thẻ bọc, còn focus
 * rơi vào `<input>` bên trong. `focus:` trên thẻ bọc không bao giờ khớp.
 */
export const FIELD_STATE: Record<FieldState, string> = {
  default:
    'bg-neutral-secondary-medium border-default-medium ' +
    'focus-within:border-brand focus-within:ring-2 focus-within:ring-brand-subtle ' +
    'dark:focus-within:ring-brand-950',
  error:
    'bg-danger-soft border-danger ' +
    'focus-within:border-danger focus-within:ring-2 focus-within:ring-danger-medium',
  success:
    'bg-success-soft border-success ' +
    'focus-within:border-success focus-within:ring-2 focus-within:ring-success-medium',
};

/** Nền và con trỏ khi ô bị khoá. Áp đè lên `FIELD_STATE`. */
export const FIELD_DISABLED = 'bg-disabled opacity-60 cursor-not-allowed';

/** Bo góc — 12px cho mọi cỡ, theo Figma `bieu-mau.md`. */
export const FIELD_RADIUS = 'rounded-md';

/**
 * Lớp của nhãn phía trên ô.
 *
 * `text-heading` chứ không `text-body`: nhãn là thứ người dùng đọc đầu tiên để
 * biết ô này hỏi gì, nó phải đậm hơn chữ phụ.
 */
export const FIELD_LABEL = 'inline-flex items-center gap-1 text-sm font-medium text-heading';

/** Khoảng cách nhãn → ô. */
export const FIELD_LABEL_GAP = 'mb-1.5';

/**
 * Vị trí nhãn so với ô: `top` (mặc định, nhãn trên ô) hoặc `left` (nhãn cùng
 * hàng, bên trái — form dạng bảng: cài đặt, hồ sơ). Nhãn nổi thắng cả hai.
 */
export type LabelPosition = 'top' | 'left';

/**
 * Khung ngoài của host khi nhãn `left`: lưới 2 cột. Cột 1 = nhãn, rộng theo
 * `--ol-label-w` (input `labelWidth`, mặc định 8rem). Cột 2 = mọi thứ còn lại
 * — khung nhập, dòng gợi ý/lỗi — nên chữ lỗi thẳng mép ô, không chui xuống
 * dưới nhãn. `[&>ol-field-label]` cụ thể hơn `[&>*]` nên nhãn thắng cột.
 */
export const FIELD_LABEL_BESIDE =
  'grid grid-cols-[var(--ol-label-w,8rem)_minmax(0,1fr)] items-start gap-x-3 [&>*]:col-start-2 [&>ol-field-label]:col-start-1 [&>ol-field-label]:row-start-1';

/** Lớp khung ngoài theo vị trí nhãn — rỗng khi nhãn trên hoặc nhãn nổi. */
export function fieldLabelLayout(position: LabelPosition, floating: boolean): string {
  if (floating) return '';
  switch (position) {
    case 'left':
      return FIELD_LABEL_BESIDE;
    case 'top':
      return '';
  }
}

/** Dấu sao bắt buộc. */
export const FIELD_ASTERISK = 'text-fg-danger font-bold';

/**
 * Chữ trợ giúp dưới ô, đổi màu theo trạng thái.
 *
 * Trạng thái lỗi mà chữ vẫn màu phụ thì người dùng không biết dòng đó là lời
 * giải thích lỗi hay chú thích thường.
 */
export const FIELD_HELPER: Record<FieldState, string> = {
  default: 'text-xs text-body',
  error: 'text-xs text-fg-danger',
  success: 'text-xs text-fg-success',
};

/** Khoảng cách ô → chữ trợ giúp. */
export const FIELD_HELPER_GAP = 'mt-1.5';

/**
 * Gộp chiều cao · đệm ngang · cỡ chữ · bo góc cho một cỡ.
 *
 * Tiện cho component không có icon. Component có icon tự ghép từ các bảng
 * riêng để thay `px-*` bằng `ps-*`.
 */
export function fieldSizeClasses(size: FieldSize): string {
  return [FIELD_HEIGHT[size], FIELD_PADDING_X[size], FIELD_TEXT[size], FIELD_RADIUS].join(' ');
}

// ── Nhãn nổi (floating label) ─────────────────────────────────────────

/**
 * Ba kiểu nhãn nổi — Figma `ol-floating-label` (#1149:50454) trục `Type`:
 *
 * - `outlined` — **Bordered**: viền đủ, nhãn nổi nằm ĐÈ lên viền trên.
 * - `filled`   — **With background**: nền xám + gạch chân 2px, nhãn nổi thành
 *                một hàng 20px ở trên, nằm trong nền.
 * - `standard` — **Default**: chỉ gạch chân 2px, nhãn nổi thành hàng 20px ở trên.
 */
export type FloatingVariant = 'outlined' | 'filled' | 'standard';

/**
 * Vị trí ngang của nhãn KHI NỔI (px) = đệm ngang của ô (`FIELD_PADDING_X`) —
 * Figma đặt nhãn nổi thẳng mép chữ, kể cả khi có icon đầu (nhãn nổi lên trên
 * cột icon). Phải là SỐ vì nhãn đặt bằng `style.left`, cùng hệ với vị trí nằm
 * yên (đo lúc chạy).
 */
export const FLOAT_LABEL_START: Record<FieldSize, number> = { sm: 10, base: 12, lg: 14, xl: 16 };
