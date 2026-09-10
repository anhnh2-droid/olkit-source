import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent, BadgeTheme } from '../badge/badge.component';

@Component({
  selector: 'ol-sidebar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent, BadgeComponent],
  templateUrl: './sidebar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarItemComponent {
  readonly routerLink = input<string | any[] | null>(null);
  readonly routerLinkActive = input<string>('active');
  readonly routerLinkActiveOptions = input<{ exact: boolean }>({ exact: false });
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly badgeTheme = input<BadgeTheme>('brand');
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly dot = input<boolean>(false);

  readonly itemClasses = computed(() => {
    return [
      'group flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-150',
      'text-gray-600 hover:text-brand-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800',
      '[&.active]:text-brand-600 [&.active]:bg-brand-50/80 [&.active]:font-semibold dark:[&.active]:text-brand-300 dark:[&.active]:bg-brand-950/60',
      this.active() ? 'text-brand-600 bg-brand-50/80 font-semibold dark:text-brand-300 dark:bg-brand-950/60' : '',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ].filter(Boolean).join(' ');
  });
}
