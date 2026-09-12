import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent, BadgeTheme } from '../badge/badge.component';

@Component({
  selector: 'ol-sidebar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent, BadgeComponent, NgTemplateOutlet],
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
      'text-body hover:text-fg-brand hover:bg-neutral-secondary-medium',
      '[&.active]:text-fg-brand [&.active]:bg-neutral-secondary-medium [&.active]:font-semibold',
      this.active() ? 'text-fg-brand bg-neutral-secondary-medium font-semibold' : '',
      this.disabled() ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
