import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { DropdownComponent } from './dropdown.component';

@Component({
  selector: 'ol-dropdown-item',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './dropdown-item.component.html',
  host: {
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownItemComponent {
  readonly routerLink = input<string | any[] | null>(null);
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly label = input<string | null>(null);
  readonly secondaryText = input<string | null>(null);
  readonly kbd = input<string | null>(null);
  readonly suffixIcon = input<string | null>(null);
  readonly selected = input<boolean>(false);
  readonly active = input<boolean>(false);
  readonly danger = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly itemClick = output<MouseEvent>();

  private readonly parentDropdown = inject(forwardRef(() => DropdownComponent), { optional: true });

  readonly isItemActive = computed(() => this.selected() || this.active());

  readonly itemClasses = computed(() => {
    return [
      'w-full flex items-center justify-between gap-3 px-3 py-2 text-sm font-medium rounded-xl transition-colors cursor-pointer text-left whitespace-nowrap shrink-0',
      this.danger()
        ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50'
        : this.isItemActive()
          ? 'bg-brand-50 text-brand-700 font-semibold dark:bg-brand-950/50 dark:text-brand-300'
          : 'text-gray-700 hover:text-brand-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:text-white dark:hover:bg-gray-800',
      this.disabled() ? 'opacity-40 pointer-events-none cursor-not-allowed' : '',
    ].filter(Boolean).join(' ');
  });

  handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    this.itemClick.emit(event);
    if (this.parentDropdown && (this.parentDropdown.autoClose() === true || this.parentDropdown.autoClose() === 'inside')) {
      this.parentDropdown.hide();
    }
  }
}

