import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export type BreadcrumbVariant =
  | 'default'
  | 'background'
  | 'with-dropdown'
  | 'with-group-buttons'
  | 'only-buttons'
  | 'with-badge';
export type BreadcrumbSeparator = 'chevron' | 'slash' | 'arrow' | 'dot';

@Component({
  selector: 'ol-breadcrumb',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './breadcrumb.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class BreadcrumbComponent {
  readonly variant = input<BreadcrumbVariant>('default');
  readonly separator = input<BreadcrumbSeparator>('chevron');
  readonly contained = input<boolean>(false); // alias for variant="background"

  readonly isBackground = computed(
    () => this.variant() === 'background' || this.contained()
  );

  readonly navClasses = computed(() => {
    const base = 'flex items-center text-sm font-medium';
    if (this.isBackground()) {
      return `${base} px-3 py-2 bg-gray-50 dark:bg-slate-800/80 rounded-xl border border-gray-200 dark:border-slate-700/80 shadow-xs w-fit max-w-full overflow-x-auto`;
    }
    return `${base} w-full overflow-x-auto`;
  });
}
