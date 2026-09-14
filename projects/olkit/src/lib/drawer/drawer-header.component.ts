import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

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
  imports: [IconComponent],
  template: `
    <div class="flex items-start justify-between gap-3 border-b border-default pb-4">
      <div class="min-w-0 flex-1">
        @if (heading()) {
          <h2 class="truncate text-base font-semibold text-heading">{{ heading() }}</h2>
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
export class DrawerHeaderComponent {
  readonly heading = input<string>('');
  readonly helperText = input<string>('');
  readonly showClose = input<boolean>(true);

  readonly closeClick = output<void>();
}
