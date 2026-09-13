import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Tiêu đề Modal — khớp Figma `ol-modal-header` (node 1149:71403).
 * Figma có 7 biến thể: Default, Heading & supporting text, Icon + Heading &
 * helper text, With Logo, Logo & icons, Avatar group, Breadcrumb.
 * Component lo phần khung dùng chung; nội dung giàu hơn lắp qua <ng-content>.
 */
@Component({
  selector: 'ol-modal-header',
  standalone: true,
  template: `
    <div class="flex items-start justify-between gap-3 p-5 border-b border-default-subtle">
      <div class="min-w-0 flex-1">
        @if (heading()) {
          <h3 class="truncate text-xl font-bold text-heading">{{ heading() }}</h3>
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
          <svg
            class="h-4 w-4"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 14"
          >
            <path
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
            />
          </svg>
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ModalHeaderComponent {
  readonly heading = input<string>('');
  readonly supportingText = input<string>('');
  readonly showClose = input<boolean>(true);

  readonly closeClick = output<void>();
}
