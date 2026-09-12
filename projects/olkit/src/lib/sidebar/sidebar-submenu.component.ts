import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent, BadgeTheme } from '../badge/badge.component';

@Component({
  selector: 'ol-sidebar-submenu',
  standalone: true,
  imports: [CommonModule, IconComponent, BadgeComponent],
  templateUrl: './sidebar-submenu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarSubmenuComponent {
  readonly label = input<string>('');
  readonly icon = input<string | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly badgeTheme = input<BadgeTheme>('brand');
  readonly isOpen = model<boolean>(false);
  readonly active = input<boolean>(false);

  /**
   * Bo 12px = `--radius-md`. Figma `ol-sidebar-submenu` (#1149:82699) để `cornerRadius: 12` ở
   * 7/8 variant. `rounded-xl` là 24px, gấp đôi thiết kế.
   */
  readonly triggerClasses = computed(() => {
    return [
      'group w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-all duration-150 cursor-pointer text-left',
      'text-body hover:text-fg-brand hover:bg-neutral-secondary-medium',
      this.active() || this.isOpen() ? 'text-fg-brand font-semibold' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  toggle(): void {
    this.isOpen.update((v) => !v);
  }
}
