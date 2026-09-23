import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OlIcon } from '../icon/icon.component';
import { OlBadge, BadgeColor } from '../badge/badge.component';

@Component({
  selector: 'ol-bottom-nav-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon, OlBadge],
  templateUrl: './bottom-nav-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlBottomNavItem {
  readonly routerLink = input<string | any[] | null>(null);
  readonly routerLinkActive = input<string>('active');
  readonly routerLinkActiveOptions = input<{ exact: boolean }>({ exact: false });
  readonly href = input<string | null>(null);
  readonly icon = input<string>('');
  readonly label = input<string>('');
  readonly badge = input<string | number | null>(null);
  readonly badgeColor = input<BadgeColor>('danger');
  readonly isCenterAction = input<boolean>(false);
  readonly active = input<boolean>(false);

  readonly itemClasses = computed(() => {
    if (this.isCenterAction()) {
      return 'relative -top-5 flex flex-col items-center justify-center group focus:outline-none';
    }
    return [
      'flex flex-col items-center justify-center flex-1 py-1 px-1 min-w-0 transition-colors duration-150',
      'text-body hover:text-fg-brand',
      '[&.active]:text-fg-brand font-medium',
      this.active() ? 'text-fg-brand font-medium' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
