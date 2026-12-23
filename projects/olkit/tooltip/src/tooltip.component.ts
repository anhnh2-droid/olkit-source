import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';

/**
 * Internal Tooltip Component
 * Renders the actual tooltip content with theme and arrow support
 * Used internally by OlTooltipDirective
 */
/**
 * Tông màu tooltip. Khai ở ĐÂY và `OlTooltipDirective` dùng lại — hai nơi
 * cùng một union, tách thành hai kiểu riêng là để người dùng phải nhớ chúng
 * bằng nhau.
 */
export type OlTooltipTheme = 'subtle' | 'dark' | 'light' | 'brand';

/**
 * Viền mũi tên chỉ ở HAI cạnh quay ra ngoài hộp.
 *
 * Mũi tên là ô vuông 8px xoay 45°, đặt lòi nửa ra ngoài mép hộp (-4px). Viền
 * cả bốn cạnh thì nửa nằm TRONG hộp cũng có viền — hiện thành hình thoi nhỏ
 * lấn vào tooltip (báo 2026-09-28, theme `light`). `data-side` là hướng thật
 * sau khi tự lật, do `OlPositioningService.applyArrowPosition` ghi vào.
 *
 * Xoay 45° theo chiều kim đồng hồ: cạnh dưới + phải quay xuống, trên + trái
 * quay lên, trên + phải quay sang phải, dưới + trái quay sang trái.
 */
const ARROW_OUTER_EDGES = [
  'data-[side=top]:border-t-0 data-[side=top]:border-l-0',
  'data-[side=bottom]:border-b-0 data-[side=bottom]:border-r-0',
  'data-[side=left]:border-b-0 data-[side=left]:border-l-0',
  'data-[side=right]:border-t-0 data-[side=right]:border-r-0',
].join(' ');

/** Hướng hiện tooltip so với phần tử đích. */
export type OlTooltipPosition = 'top' | 'bottom' | 'left' | 'right';

@Component({
  selector: 'ol-tooltip-internal',
  standalone: true,
  template: `
    <div
      [class]="tooltipClasses()"
      role="tooltip"
      [id]="tooltipId()"
      [animate.enter]="instant() ? '' : 'tooltip-fade-enter'"
    >
      {{ content() }}
      @if (arrow()) {
        <div [class]="arrowClasses()" #arrowEl></div>
      }
    </div>
  `,
  styles: [
    `
      @import './styles/animations.css';

      /* Keyframe chứ không transition: hiệu ứng vào giữ opacity 1 (forwards). */
      .tooltip-leave {
        animation: tooltipLeave 100ms ease-in forwards;
      }
      @keyframes tooltipLeave {
        to {
          opacity: 0;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTooltip {
  /** Tooltip content text */
  readonly content = input.required<string>();

  /** Theme variant — mặc định `subtle` (nền Primary 50). */
  readonly theme = input<OlTooltipTheme>('subtle');

  /** Tooltip ID for ARIA */
  readonly tooltipId = input<string>('');

  /** Hiện ngay, không chạy hiệu ứng vào (thay chỗ tooltip vừa tắt). */
  readonly instant = input<boolean>(false);

  /** Show arrow */
  readonly arrow = input<boolean>(true);

  /**
   * Computed tooltip classes based on theme
   */
  tooltipClasses = computed(() => {
    /*
     * KHÔNG `whitespace-nowrap` — nó mâu thuẫn với `max-w-xs` đứng ngay cạnh.
     *
     * Hai class này cùng lúc thì `nowrap` thắng: chữ không được phép xuống
     * dòng nên `max-width` chỉ bó cái HỘP lại, còn chữ cứ chạy thẳng ra ngoài.
     * Đo /tooltip ngày 2026-09-25 với nội dung 160 ký tự: hộp đúng 320px
     * nhưng `scrollWidth` lên **1070px** — chữ tràn khỏi nền tối ra cả hai
     * phía. Chụp ảnh thấy rõ.
     *
     * `break-words` (`overflow-wrap: break-word`) lo nốt từ đơn dài hơn 320px
     * — ví dụ một URL hay mã lớp không có dấu cách: không có nó thì từ đó vẫn
     * tràn dù đã bỏ `nowrap`.
     *
     * Tooltip ngắn KHÔNG bị ảnh hưởng: `max-w-xs` là giới hạn TRÊN, hộp vẫn
     * ôm sát nội dung khi chữ ngắn hơn.
     */
    const baseClasses = 'px-3 py-2 rounded-lg text-sm font-medium break-words z-tooltip max-w-xs';

    // Figma `ol-tooltip` chỉ định nghĩa nền tối; hai theme `light` và `brand`
    // là mở rộng NGOÀI Figma nên giữ bậc số cho tới khi thiết kế định nghĩa.
    //
    // `light` KHÔNG được có nhánh `dark:` ghim màu. Bản cũ viết
    // `dark:bg-neutral-tertiary text-heading dark:text-gray-800`: ở chế độ tối
    // nền thành `--bg-tertiary` = `#1e2939` còn chữ bị ghim `gray-800` =
    // `#1e2939` — ĐO TRÊN CHROME ngày 2026-09-18: nền và chữ bằng nhau y hệt,
    // tooltip VÔ HÌNH, tương phản 1:1.
    //
    // `bg-neutral-primary` + `text-heading` đã tự đảo theo chế độ tối và theo
    // từng theme, nên bỏ hẳn nhánh `dark:` là đủ.
    //
    // `subtle` — nền Primary 50 (`bg-brand-softer` = brand-50, tối: brand-950),
    // chữ `text-fg-brand-strong` (brand-900, tối: brand-300), viền
    // `border-brand-subtle` (brand-200, tối: brand-800). Cả ba là token ngữ
    // nghĩa đã có khối `.dark` — KHÔNG ghim `dark:`, cùng lý do với `light`.
    const themeClasses = {
      subtle: 'bg-brand-softer text-fg-brand-strong border border-brand-subtle shadow-md',
      dark: 'bg-dark text-white shadow-lg',
      light: 'bg-neutral-primary text-heading border border-default shadow-md',
      brand: 'bg-brand text-white shadow-lg',
    };

    return `${baseClasses} ${themeClasses[this.theme()]}`;
  });

  /**
   * Computed arrow classes based on theme
   */
  arrowClasses = computed(() => {
    const baseClasses = 'absolute w-2 h-2 rotate-45';

    const themeClasses = {
      // Phải ĐỒNG BỘ với nền + viền hộp ở `tooltipClasses` — mũi tên là phần
      // nối liền hộp, lệch màu là thấy ngay đường gãy.
      subtle: `bg-brand-softer border border-brand-subtle ${ARROW_OUTER_EDGES}`,
      dark: 'bg-dark',
      light: `bg-neutral-primary border border-default ${ARROW_OUTER_EDGES}`,
      brand: 'bg-brand',
    };

    return `${baseClasses} ${themeClasses[this.theme()]}`;
  });
}
