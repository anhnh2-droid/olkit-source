import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent, BadgeTheme } from '../badge/badge.component';

@Component({
  selector: 'ol-bottom-nav-item',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent, BadgeComponent],
  templateUrl: './bottom-nav-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNavItemComponent {
  readonly routerLink = input<string | any[] | null>(null);
  readonly routerLinkActive = input<string>('active');
  readonly routerLinkActiveOptions = input<{ exact: boolean }>({ exact: false });
  readonly href = input<string | null>(null);
  readonly icon = input<string>('');
  readonly label = input<string>('');
  readonly badge = input<string | number | null>(null);
  readonly badgeTheme = input<BadgeTheme>('danger');
  readonly isCenterAction = input<boolean>(false);
  readonly active = input<boolean>(false);

  readonly itemClasses = computed(() => {
    if (this.isCenterAction()) {
      return 'relative -top-5 flex flex-col items-center justify-center group focus:outline-none';
    }
    return [
      'flex flex-col items-center justify-center flex-1 py-1 px-1 min-w-0 transition-colors duration-150',
      'text-gray-500 hover:text-brand-700 dark:text-gray-400 dark:hover:text-white',
      '[&.active]:text-brand-700 dark:[&.active]:text-brand-400 font-medium',
      this.active() ? 'text-brand-700 dark:text-brand-400 font-medium' : '',
    ].filter(Boolean).join(' ');
  });
}
