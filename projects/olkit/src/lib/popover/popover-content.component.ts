import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Phần nội dung bên trong Popover — khớp Figma `ol-popover-content`
 * (node 1149:81187, 9 biến thể).
 * Tách riêng để dựng popover tuỳ biến mà vẫn giữ đúng padding/typography
 * của design system, thay vì mỗi nơi tự căn lề một kiểu.
 */
@Component({
  selector: 'ol-popover-content',
  standalone: true,
  template: `
    @if (heading()) {
      <div class="px-4 py-2.5 bg-surface-sunken/60 border-b border-border">
        <h3 class="text-sm font-semibold text-heading">{{ heading() }}</h3>
      </div>
    }
    <div class="px-4 py-3 text-sm text-body">
      <ng-content />
    </div>
    @if (hasFooter()) {
      <div class="px-4 py-2.5 border-t border-border bg-surface-sunken/40">
        <ng-content select="[footer]" />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class PopoverContentComponent {
  readonly heading = input<string>('');
  readonly hasFooter = input<boolean>(false);
}
