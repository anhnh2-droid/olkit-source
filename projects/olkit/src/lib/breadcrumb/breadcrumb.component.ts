import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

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

@Component({
  selector: 'ol-breadcrumb',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './breadcrumb.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class BreadcrumbComponent {
  readonly variant = input<BreadcrumbVariant>('default');
  readonly separator = input<BreadcrumbSeparator>('chevron');
  readonly contained = input<boolean>(false); // alias for variant="background"

  readonly isBackground = computed(() => this.variant() === 'background' || this.contained());

  readonly navClasses = computed(() => {
    const base = 'flex items-center text-sm font-medium';
    if (this.isBackground()) {
      return `${base} px-3 py-2 bg-neutral-tertiary/80 rounded-md border border-default/80 shadow-xs w-fit max-w-full overflow-x-auto`;
    }
    return `${base} w-full overflow-x-auto`;
  });
}
