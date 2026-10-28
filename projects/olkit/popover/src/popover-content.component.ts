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
        @switch (headingLevel()) {
          @case (1) {
            <h1 class="text-sm font-semibold text-heading">{{ heading() }}</h1>
          }
          @case (2) {
            <h2 class="text-sm font-semibold text-heading">{{ heading() }}</h2>
          }
          @case (4) {
            <h4 class="text-sm font-semibold text-heading">{{ heading() }}</h4>
          }
          @case (5) {
            <h5 class="text-sm font-semibold text-heading">{{ heading() }}</h5>
          }
          @case (6) {
            <h6 class="text-sm font-semibold text-heading">{{ heading() }}</h6>
          }
          @default {
            <h3 class="text-sm font-semibold text-heading">{{ heading() }}</h3>
          }
        }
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
export class OlPopoverContent {
  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 3 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);
  readonly heading = input<string>('');
  readonly hasFooter = input<boolean>(false);
}
