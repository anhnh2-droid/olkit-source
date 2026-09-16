import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlIcon } from '../icon/icon.component';

/**
 * Tiêu đề Modal — khớp Figma `ol-modal-header` (node 1149:71403).
 * Figma có 7 biến thể: Default, Heading & supporting text, Icon + Heading &
 * helper text, With Logo, Logo & icons, Avatar group, Breadcrumb.
 * Component lo phần khung dùng chung; nội dung giàu hơn lắp qua <ng-content>.
 */
/*
 * GHÉP VỚI `ol-modal`: phần đầu của `ol-modal` nằm trong `@if (title() ||
 * dismissible())`, nên muốn dùng component này thì phải TẮT nó đi —
 * `title=""` kèm `[dismissible]="false"` — rồi lắp vào `<ng-content />` trần
 * của phần thân. Để nguyên `title` là lồng hai khung `p-5 border-b`.
 */
@Component({
  selector: 'ol-modal-header',
  standalone: true,
  imports: [OlIcon],
  template: `
    <div class="flex items-start justify-between gap-3 p-5 border-b border-default-subtle">
      <div class="min-w-0 flex-1">
        @if (heading()) {
          @switch (headingLevel()) {
            @case (1) {
              <h1 class="truncate text-xl font-bold text-heading">{{ heading() }}</h1>
            }
            @case (2) {
              <h2 class="truncate text-xl font-bold text-heading">{{ heading() }}</h2>
            }
            @case (4) {
              <h4 class="truncate text-xl font-bold text-heading">{{ heading() }}</h4>
            }
            @case (5) {
              <h5 class="truncate text-xl font-bold text-heading">{{ heading() }}</h5>
            }
            @case (6) {
              <h6 class="truncate text-xl font-bold text-heading">{{ heading() }}</h6>
            }
            @default {
              <h3 class="truncate text-xl font-bold text-heading">{{ heading() }}</h3>
            }
          }
        }
        @if (supportingText()) {
          <p class="mt-1 text-sm text-body">{{ supportingText() }}</p>
        }
        <ng-content />
      </div>
      @if (showClose()) {
        <button
          type="button"
          (click)="closeClick.emit()"
          aria-label="Đóng hộp thoại"
          class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-body-subtle transition-colors hover:bg-neutral-tertiary hover:text-heading focus:outline-hidden focus:ring-2 focus:ring-brand-subtle cursor-pointer"
        >
          <ol-icon name="close-circle" size="sm" />
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlModalHeader {
  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 3 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);
  readonly heading = input<string>('');
  readonly supportingText = input<string>('');
  readonly showClose = input<boolean>(true);

  readonly closeClick = output<void>();
}
