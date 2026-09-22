import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OlIcon } from '../icon/icon.component';

@Component({
  selector: 'ol-navbar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon],
  templateUrl: './navbar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlNavbarItem {
  readonly routerLink = input<string | any[] | null>(null);
  readonly routerLinkActive = input<string>('active');
  readonly routerLinkActiveOptions = input<{ exact: boolean }>({ exact: false });
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly label = input<string | null>(null);
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly itemClasses = computed(() => {
    return [
      'inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0',
      /**
       * Hover CHỈ cho mục KHÔNG active — cùng lý do với `ol-sidebar-item`:
       * `:hover` tính như một class nên hover (0,2,0) thắng `bg-brand` (0,1,0),
       * di chuột vào mục đang mở là mất nền đặc. Xem chú thích đầy đủ ở đó.
       */
      'text-body not-[.active]:hover:text-fg-brand not-[.active]:hover:bg-neutral-secondary-medium',
      /** Cùng luật active với `ol-sidebar-item` — xem chú thích đầy đủ ở đó. */
      '[&.active]:text-white [&.active]:bg-brand [&.active]:font-semibold [&.active]:border-l-4 [&.active]:border-white',
      this.active() ? 'active text-white bg-brand font-semibold border-l-4 border-white' : '',
      /** Hover của mục active: ĐẬM thêm một bậc, không nhạt đi. */
      '[&.active]:hover:bg-brand-strong',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
