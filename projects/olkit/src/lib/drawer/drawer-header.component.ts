import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlIcon } from '../icon/icon.component';

/**
 * Tiêu đề của Drawer — khớp Figma `ol-drawer-header` (node 1149:37184).
 * Figma có 8 biến thể: Heading, Logo, With icon, With breadcrumb,
 * With user group, Logo & text, With avatar, Logo & icons.
 * Ở đây dựng phần khung dùng chung (tiêu đề + mô tả + nút đóng); các biến thể
 * giàu nội dung hơn lắp qua <ng-content> theo đúng cách compose của thư viện.
 */
@Component({
  selector: 'ol-drawer-header',
  standalone: true,
  imports: [OlIcon],
  template: `
    <div class="flex items-start justify-between gap-3 border-b border-default pb-4">
      <div class="min-w-0 flex-1">
        @if (heading()) {
          @switch (headingLevel()) {
            @case (1) {
              <h1 class="truncate text-base font-semibold text-heading">{{ heading() }}</h1>
            }
            @case (3) {
              <h3 class="truncate text-base font-semibold text-heading">{{ heading() }}</h3>
            }
            @case (4) {
              <h4 class="truncate text-base font-semibold text-heading">{{ heading() }}</h4>
            }
            @case (5) {
              <h5 class="truncate text-base font-semibold text-heading">{{ heading() }}</h5>
            }
            @case (6) {
              <h6 class="truncate text-base font-semibold text-heading">{{ heading() }}</h6>
            }
            @default {
              <h2 class="truncate text-base font-semibold text-heading">{{ heading() }}</h2>
            }
          }
        }
        @if (helperText()) {
          <p class="mt-1 text-sm text-body">{{ helperText() }}</p>
        }
        <ng-content />
      </div>
      @if (showClose()) {
        <button
          type="button"
          (click)="closeClick.emit()"
          aria-label="Đóng"
          class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-body-subtle transition-colors hover:bg-neutral-tertiary hover:text-heading focus:outline-hidden focus:ring-2 focus:ring-brand-subtle cursor-pointer"
        >
          <ol-icon name="close-circle" size="xs" />
          <span class="sr-only">Đóng</span>
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlDrawerHeader {
  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 2 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(2);
  readonly heading = input<string>('');
  readonly helperText = input<string>('');
  readonly showClose = input<boolean>(true);

  readonly closeClick = output<void>();
}
