import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';

export type ButtonColor =
  | 'default'
  | 'brand'
  | 'primary'
  | 'alternative'
  | 'secondary'
  | 'tertiary'
  | 'ghost'
  | 'success'
  | 'green'
  | 'danger'
  | 'red'
  | 'warning'
  | 'yellow'
  | 'dark'
  | 'light';

export type ButtonSize = 'xs' | 'sm' | 'base' | 'l' | 'xl';

export type OlButtonType = 'button' | 'submit' | 'reset';

/** Cao theo chữ nên dùng `min-h-*`: `h-*` bị isolation.css ghim cứng. */
const ROW_SIZE: Record<ButtonSize, readonly string[]> = {
  xs: ['min-h-7', 'pointer-coarse:min-h-11', 'px-2', 'py-1', 'text-xs'],
  sm: ['min-h-9', 'pointer-coarse:min-h-11', 'px-2', 'py-1', 'text-sm'],
  base: ['min-h-10', 'pointer-coarse:min-h-11', 'px-2', 'py-1', 'text-sm'],
  l: ['min-h-12', 'px-2', 'py-2', 'text-base'],
  xl: ['min-h-13', 'px-2', 'py-2', 'text-base'],
};

/** `center`: nút thường. `start`: nút dạng dòng trong danh sách, chữ canh trái và được xuống dòng. */
export type OlButtonAlign = 'center' | 'start';

/**
 * Ghép class, bỏ `shadow-xs` của lớp nền khi biến thể đã chọn `shadow-none`
 * (ghost, disabled). Để cả hai thì `shadow-xs` thắng theo thứ tự CSS — nút
 * ghost từng mang bóng mờ dù khai `shadow-none` (đo 2026-10-06, nút Đăng xuất
 * chỉ-icon trong khay menu mobile).
 */
function joinButtonClasses(classes: string[]): string {
  const out = classes.includes('shadow-none') ? classes.filter((c) => c !== 'shadow-xs') : classes;
  return out.join(' ');
}

@Component({
  selector: 'ol-button',
  standalone: true,
  imports: [CommonModule, OlTooltipDirective],
  templateUrl: './button.component.html',
  // Icon đến qua ng-content nên mang encapsulation của component cha; ::ng-deep
  // là cách duy nhất để button ép size icon con. Selector luôn bắt đầu bằng
  // .ol-btn-ico-* nên chỉ ảnh hưởng bên trong chính button này.
  styles: [
    `
      .ol-btn-ico-14 ::ng-deep ol-icon,
      .ol-btn-ico-14 ::ng-deep ol-icon > span {
        width: 14px !important;
        height: 14px !important;
      }
      .ol-btn-ico-16 ::ng-deep ol-icon,
      .ol-btn-ico-16 ::ng-deep ol-icon > span {
        width: 16px !important;
        height: 16px !important;
      }
      .ol-btn-ico-20 ::ng-deep ol-icon,
      .ol-btn-ico-20 ::ng-deep ol-icon > span {
        width: 20px !important;
        height: 20px !important;
      }
      /* iconOnly ẩn slot mặc định bằng sr-only để nút chỉ-icon vẫn có tên đọc
         được. Nhưng phần lớn nơi dùng đặt CHÍNH ICON ở slot đó (ol-button
         [iconOnly] bọc một ol-icon trần — 16/17 chỗ trong repo), nên icon bị
         ẩn theo và nút TRỐNG TRƠN. Đo 2026-09-17 trên nhóm chọn khung xem của
         docs: 3 nút, 0 icon nhìn thấy.

         sr-only đặt position:absolute + clip-path trên chính span, con không
         tự thoát ra được — phải trả span về luồng bình thường khi nó CÓ icon,
         rồi ẩn riêng node văn bản bằng font-size 0. Selector :has() làm được
         việc này mà không cần đọc DOM từ TypeScript.

         Không dùng contentChildren(OlIcon): nó bắt CẢ icon có leftIcon (đo
         được 1 và 1) vì không biết icon rơi vào slot nào. */
      [data-noi-dung].sr-only:has(ol-icon, svg, img) {
        position: static;
        width: auto;
        height: auto;
        margin: 0;
        padding: 0;
        overflow: visible;
        clip: auto;
        clip-path: none;
        white-space: normal;
        /* Node văn bản trần (nếu có) vẫn phải biến mất — nút chỉ-icon không
           được hiện chữ. Icon con lấy lại cỡ thật từ .ol-btn-ico-* . */
        font-size: 0;
        line-height: 0;
      }
      /* Loading: spinner đứng thay icon, nên mọi icon từ ng-content bị ẩn.
         Vẫn giữ chữ để người dùng biết nút đang làm gì. */
      .ol-btn-loading ::ng-deep ol-icon,
      .ol-btn-loading ::ng-deep > svg:not(.animate-spin),
      .ol-btn-loading ::ng-deep > img {
        display: none !important;
      }
      /* Icon dán thẳng bằng svg/img thay vì ol-icon cũng theo cùng kích thước. */
      .ol-btn-ico-14 ::ng-deep > svg:not(.animate-spin),
      .ol-btn-ico-14 ::ng-deep > img {
        width: 14px;
        height: 14px;
      }
      .ol-btn-ico-16 ::ng-deep > svg:not(.animate-spin),
      .ol-btn-ico-16 ::ng-deep > img {
        width: 16px;
        height: 16px;
      }
      .ol-btn-ico-20 ::ng-deep > svg:not(.animate-spin),
      .ol-btn-ico-20 ::ng-deep > img {
        width: 20px;
        height: 20px;
      }
      /* Trên màn hình cảm ứng, nút gọn (xs 32px / sm 36px) giữ bề mặt gọn
         nhưng mở rộng vùng chạm vô hình đạt 44px (Apple HIG) mà không đổi layout. */
      @media (pointer: coarse) {
        button.h-7,
        button.h-8,
        button.h-9 {
          position: relative;
        }
        button.h-7::after {
          content: '';
          position: absolute;
          inset: -8px 0;
        }
        button.h-8::after {
          content: '';
          position: absolute;
          inset: -6px;
        }
        button.h-9::after {
          content: '';
          position: absolute;
          inset: -5px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "fullWidth() ? 'flex w-full' : 'inline-flex shrink-0'",
  },
})
export class OlButton {
  readonly color = input<ButtonColor>('brand');
  readonly focusColor = input<ButtonColor | null>(null);
  readonly size = input<ButtonSize>('base');
  readonly pill = input<boolean>(false);
  readonly outline = input<boolean>(false);
  readonly iconOnly = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly type = input<OlButtonType>('button');

  /** Nút rộng hết khối chứa. Đặt `w-full` lên `<ol-button>` không tới được `<button>`. */
  readonly fullWidth = input<boolean>(false);

  /**
   * `start`: nút dạng dòng (mục chọn trong bảng lọc, danh sách). Chữ canh trái, đậm thường,
   * dài thì xuống dòng và nút cao theo; màn cảm ứng cao từ 44px. Thường đi với `fullWidth`.
   */
  readonly align = input<OlButtonAlign>('center');

  /**
   * Đang bật: nền nhạt và chữ màu thương hiệu, thay màu của `color`. Chỉ là hình thức; nút kiểu
   * công tắc vẫn cần `ariaPressed` cho trình đọc màn hình.
   */
  readonly active = input<boolean>(false);

  /** Viền đứt, nền trong: nút mời thêm điều kiện hay thêm mục. `active` thì viền liền trở lại. */
  readonly dashed = input<boolean>(false);

  /**
   * Lý do nút bị khóa. Có lý do thì nút khóa vẫn nhận chuột và Tab để hiện tooltip, trình đọc màn
   * hình đọc `aria-disabled`; bấm không làm gì. Không có thì khóa bằng `disabled` như thường.
   */
  readonly disabledReason = input<string>('');

  protected readonly explainsDisabled = computed(
    () => this.disabled() && !this.loading() && !!this.disabledReason(),
  );

  /**
   * Tên đọc được cho nút **chỉ có icon**. Không có nó thì trình đọc màn hình
   * đọc ra một nút trống — đo DOM 12 trang docs từng ra 48 nút như vậy.
   *
   * Rỗng thì không phát ra thuộc tính, nút có chữ giữ nguyên tên từ nội dung.
   */
  readonly ariaLabel = input<string>('');

  /**
   * Trạng thái mở/đóng của vùng mà nút này điều khiển.
   *
   * Cần vì đặt `[attr.aria-expanded]` thẳng lên `<ol-button>` **KHÔNG có tác
   * dụng**: thuộc tính dừng ở thẻ bọc, không tới `<button>` bên trong — mà
   * trình đọc màn hình đọc `<button>`. Đo `/collapse`: hai nút có
   * `aria-expanded` trên host, `<button>` bên trong không có gì.
   *
   * Nhìn mã thì tưởng đã làm đúng trợ năng, nên đây là loại lỗi im lặng.
   */
  readonly ariaExpanded = input<boolean | null>(null);

  /** `id` của vùng nội dung nút này điều khiển. Cùng lý do với `ariaExpanded`. */
  readonly ariaControls = input<string>('');

  /** `id` của phần tử popover native (`[attr.popovertarget]` trên `<button>`). */
  readonly popoverTarget = input<string>('');

  /** Trạng thái bật/tắt cho nút kiểu công tắc. Cùng lý do với `ariaExpanded`. */
  readonly ariaPressed = input<boolean | null>(null);

  /**
   * Nội dung tooltip cho nút CHỈ-ICON, lấy từ `ariaLabel`.
   *
   * Đo 10 trang docs (BUG-018): **460 nút chỉ-icon, 0 nút câm** với trình đọc
   * màn hình, nhưng **343 nút** có tên đọc được mà rê chuột không hiện gì.
   * Chuẩn WAI-ARIA: nút chỉ-icon phải có nhãn NHÌN THẤY khi hover.
   *
   * Dùng `ariaLabel` sẵn có chứ không thêm input mới — cùng một thông tin.
   *
   * Chỉ bật cho `iconOnly`: nút có chữ đã tự hiện nghĩa, thêm tooltip lặp lại
   * đúng dòng chữ đang nhìn là nhiễu.
   *
   * Rủi ro BUG-018 nêu ("chồng lên tooltip người dùng tự gắn") đã ĐO: hai
   * directive lồng nhau, hover phần tử trong chỉ hiện MỘT tooltip vì
   * `mouseenter` không nổi bọt. Xem `tooltip-nested.spec.ts`.
   */
  readonly tooltipText = computed(() => {
    if (this.explainsDisabled()) return this.disabledReason();
    return this.iconOnly() ? this.ariaLabel() : '';
  });

  readonly focusRingClass = computed(() => {
    const configuredColor = this.focusColor();
    const color = configuredColor ?? this.color();

    if (configuredColor === null) {
      if (this.outline()) {
        switch (color) {
          case 'green':
          case 'success':
            return 'focus:ring-success-subtle';
          case 'red':
          case 'danger':
            return 'focus:ring-danger-subtle';
          case 'yellow':
          case 'warning':
            return 'focus:ring-warning-subtle';
          case 'dark':
            return 'focus:ring-gray-400';
          default:
            return 'focus:ring-brand-subtle';
        }
      }

      switch (color) {
        case 'green':
        case 'success':
          return 'focus:ring-success-subtle';
        case 'red':
        case 'danger':
          return 'focus:ring-danger-subtle';
        case 'yellow':
        case 'warning':
          return 'focus:ring-warning-subtle';
        case 'dark':
          return 'focus:ring-border';
        case 'ghost':
        case 'light':
          return 'focus:ring-border-light';
        default:
          return 'focus:ring-brand-subtle';
      }
    }

    switch (color) {
      case 'green':
      case 'success':
        return 'focus:ring-success';
      case 'red':
      case 'danger':
        return 'focus:ring-danger';
      case 'yellow':
      case 'warning':
        return 'focus:ring-fg-warning';
      case 'dark':
        return 'focus:ring-border';
      case 'ghost':
      case 'light':
        return 'focus:ring-gray-400';
      default:
        return 'focus:ring-brand';
    }
  });

  readonly btnClick = output<MouseEvent>();

  /**
   * Kích thước icon (px) theo bảng Figma ol-button.
   * Có chữ:  xs 14 · sm/md/lg 16 · xl 20
   * Chỉ icon: xs/sm 14-16 · md/lg/xl 20
   */
  readonly iconPx = computed<14 | 16 | 20>(() => {
    const s = this.size();
    if (this.iconOnly()) {
      if (s === 'xs') return 14;
      if (s === 'sm') return 16;
      return 20;
    }
    if (s === 'xs') return 14;
    if (s === 'xl') return 20;
    return 16;
  });

  readonly buttonClasses = computed(() => {
    const c = this.color();
    const s = this.size();
    const isPill = this.pill();
    const isOutline = this.outline();
    const isIconOnly = this.iconOnly();
    const isDisabled = this.disabled() || this.loading();
    const isRow = this.align() === 'start' && !isIconOnly;
    const isActive = this.active();

    const classes: string[] = [
      'inline-flex',
      'items-center',
      'gap-1.5',
      'shrink-0',
      ...(isRow
        ? [
            'justify-start!',
            'text-start',
            'whitespace-normal',
            'leading-snug!',
            isActive ? 'font-medium' : 'font-normal',
          ]
        : ['justify-center', 'text-center', 'whitespace-nowrap', 'leading-none', 'font-medium']),
      'focus:outline-hidden',
      'focus:ring-2',
      'select-none',
      'shadow-xs',
      'cursor-pointer',
      'border',
      'min-h-[var(--ol-btn-min-h,auto)]',
    ];

    // Corner radius (Figma standard 12px = rounded-md, Pill = rounded-full)
    if (isPill) {
      classes.push('rounded-full');
    } else {
      classes.push('rounded-md');
    }

    /*
     * Kích thước theo Figma `ol-button` (đọc 625 biến thể, 2026-09-15).
     * HAI BẢNG KHÁC NHAU — chú thích cũ gộp làm một nên sai bốn chỗ:
     *
     *   Icon only=True   32 · 36 · 40 · 44 · 48  vuông, padding 0
     *   Icon only=False  cao 28 · 36 · 40 · 48 · 52
     *                    padX  12 · 12 · 16 · 20 · 24
     *                    padY   6 ·  8 · 10 · 12 · 14
     *
     * padX KHÔNG cộng thêm để bù viền: Figma đo padX=16 cho MỌI màu và mọi
     * kiểu viền ở cỡ base (Secondary/Tertiary có stroke INSIDE, ba màu outline
     * có stroke OUTSIDE — padding vẫn 16). Code cũ cộng 2px nên mọi nút rộng
     * dư 4px. `box-sizing: border-box` đã tính viền vào chiều cao rồi.
     *
     * Bo góc 12px đều mọi cỡ (`rounded-md`), riêng `pill` mới dùng full.
     * Đổi số ở đây phải cập nhật luật tương ứng trong isolation.css.
     */
    if (isRow) {
      classes.push(...ROW_SIZE[s]);
    } else if (isIconOnly) {
      switch (s) {
        case 'xs':
          classes.push('w-8', 'h-8', 'p-1.5', 'text-xs');
          break;
        case 'sm':
          classes.push('w-9', 'h-9', 'p-2', 'text-sm');
          break;
        case 'l':
          classes.push('w-11', 'h-11', 'p-3', 'text-base');
          break;
        case 'xl':
          classes.push('w-12', 'h-12', 'p-3.5', 'text-base');
          break;
        case 'base':
        default:
          classes.push('w-10', 'h-10', 'p-2', 'text-sm');
          break;
      }
    } else {
      switch (s) {
        case 'xs':
          classes.push('px-3', 'py-1.5', 'text-xs', 'h-7');
          break;
        case 'sm':
          classes.push('px-3', 'py-2', 'text-sm', 'h-9');
          break;
        case 'l':
          classes.push('px-5', 'py-3', 'text-base', 'h-12');
          break;
        case 'xl':
          classes.push('px-6', 'py-3.5', 'text-base', 'h-13');
          break;
        case 'base':
        default:
          classes.push('px-4', 'py-2.5', 'text-sm', 'h-10');
          break;
      }
    }

    // Kích thước icon con theo Figma. Icon vào qua ng-content nên không đặt
    // trực tiếp được; gắn class đánh dấu, isolation.css áp size cho ol-icon con.
    classes.push(`ol-btn-ico-${this.iconPx()}`);

    // Khi loading, spinner đứng thay icon: ẩn icon đến qua ng-content.
    if (this.loading()) {
      classes.push('ol-btn-loading');
    }

    // Disabled state (Figma exact match: #F3F4F6 bg, #99A1AF text)
    if (isDisabled) {
      // Figma State=Disabled: fills=bg-disabled, strokes=border-default-medium,
      // chữ text-fg-disabled. Token tự đổi theo chế độ nên bỏ 2 class dark:.
      classes.push(
        'bg-disabled',
        'text-fg-disabled',
        'border',
        'border-default-medium',
        'shadow-none',
        'cursor-not-allowed',
      );
      if (!this.explainsDisabled()) classes.push('pointer-events-none');
      else classes.push(this.focusRingClass());
      if (this.dashed()) classes.push('border-dashed!');
      if (this.fullWidth()) classes.push('w-full');
      return joinButtonClasses(classes);
    }

    if (isActive) {
      classes.push(
        'bg-brand-soft',
        'text-fg-brand-strong',
        isRow ? 'border-transparent' : 'border-brand-subtle',
        'hover:bg-brand-medium',
        'active:bg-brand-medium',
      );
      if (isRow) classes.push('shadow-none');
    } else if (this.dashed()) {
      classes.push(
        'border-dashed!',
        'border-default-medium',
        'bg-transparent',
        'text-body',
        'shadow-none',
        'hover:bg-neutral-secondary-medium',
        'hover:text-heading',
        'active:bg-neutral-tertiary',
      );
    } else if (isOutline) {
      // Colors & Outline Modes (Matching Figma Ôn Luyện Design System)
      switch (c) {
        case 'green':
        case 'success':
          classes.push(
            'text-fg-success',
            'border',
            'border-success',
            'hover:bg-success',
            'hover:text-white',
            // Ở dark `bg-success` sáng lên (emerald-600 #009966) nên chữ trắng
            // trên nền hover chỉ đạt 3.65. Cùng bệnh với `ol-alert` solid
            // success — BUG-005 mục 6 dặn rà đúng chỗ này.
            'dark:hover:text-fg-black',
            'active:bg-success-strong',
          );
          break;
        case 'red':
        case 'danger':
          classes.push(
            'text-fg-danger',
            'border',
            'border-danger',
            'hover:bg-danger',
            'hover:text-white',
            'active:bg-danger-strong',
          );
          break;
        case 'yellow':
        case 'warning':
          classes.push(
            'text-fg-warning',
            'border',
            'border-warning',
            'hover:bg-warning-strong',
            'hover:text-black',
            'active:bg-warning-strongest',
          );
          break;
        case 'dark':
          classes.push(
            'text-gray-800',
            'border',
            'border-gray-800',
            'hover:bg-dark',
            'hover:text-white',
            // `dark:border-gray-600` và `dark:hover:bg-gray-700` đã bỏ: đo ra
            // #000000, tức Tailwind KHÔNG sinh CSS cho chúng — nó chỉ emit
            // class xuất hiện dạng chữ trong mã, mà hai cái này chỉ có sau
            // tiền tố `dark:`. Đối chứng: `border-gray-800` thì sinh bình
            // thường (#1e2939).
            //
            // `dark:text-gray-200` (#e5e7eb) GIỮ: không token nào khớp hex đó
            // ở chế độ tối. Nhánh này còn là mã chết — Figma không vẽ
            // `Color=Dark` + `Outline=True` (chỉ Success/Danger/Warning có
            // Outline), và 0 nút nào trên docs dùng nó.
            'dark:text-gray-200',
            'dark:hover:text-white',
          );
          break;
        case 'alternative':
        case 'secondary':
        case 'light':
          classes.push(
            'text-heading',
            'bg-neutral-primary',
            'border',
            'border-default',
            'hover:bg-neutral-secondary',
            'active:bg-neutral-tertiary',
            // Bốn class `dark:*` bậc số đã bỏ: token tự lo cả hai chế độ.
            // Đọc Figma `Color=Secondary` — nền `bg-neutral-secondary-medium`
            // (sáng #f9fafb / tối #1e2939), viền `border-default-medium`
            // (#e5e7eb / #364153), chữ `text-heading` (#101828 / #ffffff).
            // Mã cũ ép ở dark: nền #101828 (SAI, phải #1e2939), chữ #e5e7eb
            // (SAI, phải #ffffff), viền #364153 (trùng nên thừa).
            'dark:hover:bg-dark',
          );
          break;
        case 'brand':
        case 'primary':
        case 'default':
        default:
          classes.push(
            'text-fg-brand',
            'border',
            'border-brand',
            'hover:bg-brand',
            'hover:text-white',
            'active:bg-brand-strong',
          );
          break;
      }
    } else {
      // Solid variants
      switch (c) {
        case 'ghost':
          // Figma Ghost: nền trong suốt, chữ text-heading, hover bg-secondary
          // #F9FAFB (code cũ dùng gray-100 #F3F4F6 — đậm hơn một bậc).
          classes.push(
            'text-heading',
            'bg-transparent',
            'border-transparent',
            'shadow-none',
            'hover:bg-neutral-secondary',
            'active:bg-neutral-tertiary',
          );
          break;
        case 'secondary':
        case 'alternative':
          // Figma Secondary: nền bg-secondary #F9FAFB, hover #F3F4F6, chữ
          // text-body #4A5565. Khác Tertiary ở nền (trắng) — trước đây code
          // gộp chung nên Secondary bị hiển thị nền trắng.
          classes.push(
            'text-body',
            'bg-neutral-secondary',
            'border',
            'border-default',
            'hover:bg-neutral-tertiary',
            'hover:text-heading',
            'active:bg-neutral-tertiary',
          );
          break;
        case 'tertiary':
          // Figma Tertiary: nền trắng, hover bg-secondary #F9FAFB.
          classes.push(
            'text-body',
            'bg-neutral-primary',
            'border',
            'border-default',
            'hover:bg-neutral-secondary',
            'hover:text-heading',
            'active:bg-neutral-tertiary',
          );
          break;
        // `light` NAY CÓ trong Figma: đã vẽ thêm 75 biến thể `Color=Light`
        // vào component set `ol-button` ngày 2026-09-15 (nền gray-100 #f3f4f6,
        // hover gray-200 #e5e7eb — lấy đúng từ mã này). Trục Color: Brand ·
        // Secondary · Tertiary · Success · Danger · Warning · Dark · Ghost ·
        // Light. Nhánh outline của `light` vẫn dùng chung với Secondary.
        case 'light':
          classes.push(
            'text-heading',
            'bg-neutral-tertiary',
            'border-transparent',
            'hover:bg-neutral-quaternary',
            'active:bg-gray-300',
            'dark:bg-dark',
            'dark:text-white',
            // #364153 ở dark = `bg-neutral-quaternary`, đo bằng getComputedStyle.
            'dark:hover:bg-neutral-quaternary',
          );
          break;
        // Figma Color=Dark, Outline=False: nền #1E2939 (bg-dark), hover
        // #101828 (bg-dark-strong), chữ trắng. Bậc số cũ đúng hex nhưng sai
        // tên; token tự đổi theo `.dark` nên bỏ được hai cặp dark: viết tay.
        case 'dark':
          classes.push(
            'text-white',
            'bg-dark',
            'border-transparent',
            'hover:bg-dark-strong',
            'active:bg-dark-strong',
          );
          break;
        case 'green':
        case 'success':
          // Figma Green: #007A55 (700), hover #006045 (800), active 900
          // (truoc day active hardcode #004D37 — khong co trong thang mau)
          classes.push(
            'text-white',
            // Ở dark nền sáng lên (Figma: bg-success dark = emerald-600 #009966
            // vs sáng emerald-700 #007A55) nên chữ trắng chỉ đạt 3.65. Cùng
            // nguyên nhân với `ol-alert` solid success.
            'dark:text-black',
            'bg-success',
            'border-transparent',
            'hover:bg-success-strong',
            'active:bg-success-strong',
          );
          break;
        case 'red':
        case 'danger':
          // Figma Crimson Red: #C70036 (700), hover #A50036 (800), active 900
          // (truoc day active hardcode #85002C — khong co trong thang mau)
          classes.push(
            'text-white',
            'bg-danger',
            'border-transparent',
            'hover:bg-danger-strong',
            'active:bg-danger-strong',
          );
          break;
        case 'yellow':
        case 'warning':
          // Figma ol-button Warning: nền VÀNG tươi yellow-400 #FFC022, hover
          // yellow-500. Vàng tươi không làm chữ được (1.64:1) nên chữ phải TỐI
          // #101828 — đạt 10.83:1 trên nền vàng.
          classes.push(
            'text-black',
            'bg-warning-strong',
            'border-transparent',
            'hover:bg-warning-strongest',
            'active:bg-warning-strongest',
          );
          break;
        case 'brand':
        case 'primary':
        case 'default':
        default:
          // Figma Brand Primary (Onluyen - Prime / Brand 700: #2B4182, hover 800: #203165, active 900: #152147)
          classes.push(
            'text-white',
            'bg-brand',
            'border-transparent',
            'hover:bg-brand-strong',
            'active:bg-brand-strong',
          );
          break;
      }
    }

    if (this.fullWidth()) classes.push('w-full');
    classes.push(this.focusRingClass());
    return joinButtonClasses(classes);
  });

  handleClick(event: MouseEvent): void {
    if (this.explainsDisabled()) {
      // Nút không mang `disabled` thật nên phải tự chặn: gửi form, menu cha, `(click)` ở host.
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!this.disabled() && !this.loading()) {
      this.btnClick.emit(event);
    }
  }
}
