import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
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

  readonly triggerClasses = computed(() => {
    return [
      'group w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-150 cursor-pointer text-left',
      'text-gray-600 hover:text-brand-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800',
      this.active() || this.isOpen() ? 'text-brand-700 font-semibold dark:text-brand-300' : '',
    ].filter(Boolean).join(' ');
  });

  toggle(): void {
    this.isOpen.update((v) => !v);
  }
}
