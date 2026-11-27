import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import type { IconSize } from '@edmicro/olkit-icons';

/**
 * Chỉ hai KIỂU TÔ. Figma `ol-breadcrumb` #1148:31317 có sáu variant, nhưng đọc
 * cấu trúc từng cái thì bốn cái kia là **cách dùng**, không phải kiểu tô:
 *
 *   With dropdown      thêm một `ol-button` ở cuối
 *   With badge         thêm `ol-badge` + `ol-button`
 *   With group buttons thêm `ol-button-group` ở đầu
 *   Only buttons       mọi mục là `ol-button` thay vì text
 *
 * Component nhận nội dung qua `<ng-content />` nên dựng được cả bốn mà không
 * cần API nào — giữ chúng trong union chỉ khiến API hứa thứ nó không làm
 * (template trước đây chỉ đọc `background`). Bốn cách dùng nay là ví dụ có code
 * copy được ở trang `/breadcrumb`.
 */
export type BreadcrumbVariant = 'default' | 'background';
export type BreadcrumbSeparator = 'chevron' | 'slash' | 'arrow' | 'dot';
export type BreadcrumbSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl';

export interface BreadcrumbSizeTokens {
  /** Cỡ chữ của chặng. */
  text: string;
  /** Khoảng cách trong mỗi chặng (`li`, `a`, `span`). */
  gap: string;
  /** Khoảng cách giữa các chặng (`ol`). */
  listGap: string;
  /** Icon nội dung của chặng. */
  icon: IconSize;
  /** Dấu ngăn dạng ký tự (`/` `→` `•`). */
  separatorText: string;
  /** Dấu ngăn dạng icon (chevron). */
  separatorIcon: IconSize;
  /** Đệm của biến thể `background`. */
  padding: string;
}

/**
 * Nguồn duy nhất cho mọi kích thước của breadcrumb — cha và mục cùng đọc.
 * Hàng `base` phải giữ đúng các class cũ (trước khi có `size`).
 */
export const BREADCRUMB_SIZES: Record<BreadcrumbSize, BreadcrumbSizeTokens> = {
  xs: {
    text: 'text-2xs',
    gap: 'gap-1',
    listGap: 'gap-1.5',
    icon: 'xs',
    separatorText: 'text-2xs',
    separatorIcon: 'xs',
    padding: 'px-2.5 py-1.5',
  },
  sm: {
    text: 'text-xs',
    gap: 'gap-1',
    listGap: 'gap-2',
    icon: 'xs',
    separatorText: 'text-xs',
    separatorIcon: 'xs',
    padding: 'px-2.5 py-1.5',
  },
  base: {
    text: 'text-sm',
    gap: 'gap-1.5',
    listGap: 'gap-2.5',
    icon: 'sm',
    separatorText: 'text-xs',
    separatorIcon: 'xs',
    padding: 'px-3 py-2',
  },
  lg: {
    text: 'text-base',
    gap: 'gap-2',
    listGap: 'gap-3',
    icon: 'base',
    separatorText: 'text-sm',
    separatorIcon: 'sm',
    padding: 'px-4 py-2.5',
  },
  xl: {
    text: 'text-lg',
    gap: 'gap-2',
    listGap: 'gap-3.5',
    icon: 'lg',
    separatorText: 'text-base',
    separatorIcon: 'sm',
    padding: 'px-4 py-2.5',
  },
};

@Component({
  selector: 'ol-breadcrumb',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './breadcrumb.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `shrink-0`: trong cột flex cao cố định, host bị ép thấp lại. Ngoài flex thì vô hại.
    class: 'block w-full shrink-0',
  },
})
export class OlBreadcrumb {
  readonly variant = input<BreadcrumbVariant>('default');
  readonly separator = input<BreadcrumbSeparator>('chevron');
  readonly size = input<BreadcrumbSize>('base');
  readonly contained = input<boolean>(false); // alias for variant="background"

  readonly isBackground = computed(() => this.variant() === 'background' || this.contained());

  private readonly sizeTokens = computed(() => BREADCRUMB_SIZES[this.size()]);

  readonly navClasses = computed(() => {
    const { text, padding } = this.sizeTokens();
    const base = `flex items-center ${text} font-medium`;
    if (this.isBackground()) {
      return `${base} ${padding} bg-neutral-tertiary/80 rounded-md border border-default/80 shadow-xs w-fit max-w-full overflow-x-auto`;
    }
    return `${base} w-full overflow-x-auto`;
  });

  readonly listClasses = computed(
    () => `inline-flex items-center ${this.sizeTokens().listGap} flex-wrap`,
  );
}
