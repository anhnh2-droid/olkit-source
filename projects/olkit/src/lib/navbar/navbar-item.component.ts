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
      'text-body hover:text-fg-brand hover:bg-neutral-secondary-medium',
      /** Cùng luật active với `ol-sidebar-item` — xem chú thích đầy đủ ở đó. */
      '[&.active]:text-white [&.active]:bg-brand [&.active]:font-semibold [&.active]:border-l-4 [&.active]:border-white',
      this.active() ? 'text-white bg-brand font-semibold border-l-4 border-white' : '',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
