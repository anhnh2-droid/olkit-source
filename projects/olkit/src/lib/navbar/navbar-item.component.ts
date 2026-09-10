import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'ol-navbar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './navbar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarItemComponent {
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
      'text-gray-600 hover:text-brand-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800',
      '[&.active]:text-brand-600 [&.active]:bg-brand-50/70 [&.active]:font-semibold dark:[&.active]:text-brand-400 dark:[&.active]:bg-brand-950/50',
      this.active() ? 'text-brand-600 bg-brand-50/70 font-semibold dark:text-brand-400 dark:bg-brand-950/50' : '',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ].filter(Boolean).join(' ');
  });
}
