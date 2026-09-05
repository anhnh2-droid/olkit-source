import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AlertColor = 'info' | 'danger' | 'success' | 'warning' | 'dark';
export type AlertVariant = 'default' | 'border-top' | 'small' | 'complex';

@Component({
  selector: 'ol-alert',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alert.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class AlertComponent {
  readonly color = input<AlertColor>('info');
  readonly variant = input<AlertVariant>('default');
  readonly title = input<string>();
  readonly badge = input<string>();
  readonly icon = input<boolean>(true);
  readonly dismissible = input<boolean>(false);
  readonly rounded = input<boolean>(true);
  readonly border = input<boolean>(true);

  readonly isVisible = model<boolean>(true);

  readonly dismissed = output<void>();

  readonly containerClasses = computed(() => {
    const c = this.color();
    const v = this.variant();
    const isBorder = this.border();
    const isRounded = this.rounded();

    const classes: string[] = ['relative', 'transition-all', 'duration-200'];

    // Border and Corner radius
    if (v === 'small') {
      classes.push('inline-flex', 'items-center', 'p-1', 'pe-4', 'text-sm', 'rounded-full', isBorder ? 'border' : '');
    } else if (v === 'border-top') {
      classes.push('flex', 'flex-col', 'p-4', 'border-t-4', isRounded ? 'rounded-b-base rounded-t-none' : '');
    } else if (v === 'complex') {
      classes.push('flex', 'flex-col', 'gap-3', 'p-4', isBorder ? 'border' : '', isRounded ? 'rounded-base' : '');
    } else {
      // default
      classes.push('flex', 'items-center', 'gap-3', 'p-4', isBorder ? 'border' : '', isRounded ? 'rounded-base' : '');
    }

    // Color theme mappings (Using Ôn Luyện Design System tokens)
    switch (c) {
      case 'info':
        classes.push(
          'bg-brand-50',
          'text-brand-900',
          'border-brand-200',
          'dark:bg-brand-950/60',
          'dark:text-brand-300',
          'dark:border-brand-800'
        );
        break;
      case 'danger':
        classes.push(
          'bg-red-50',
          'text-red-900',
          'border-red-200',
          'dark:bg-red-950/60',
          'dark:text-red-300',
          'dark:border-red-800'
        );
        break;
      case 'success':
        classes.push(
          'bg-green-50',
          'text-green-900',
          'border-green-200',
          'dark:bg-green-950/60',
          'dark:text-green-300',
          'dark:border-green-800'
        );
        break;
      case 'warning':
        classes.push(
          'bg-orange-50',
          'text-orange-900',
          'border-orange-200',
          'dark:bg-orange-950/60',
          'dark:text-orange-300',
          'dark:border-orange-800'
        );
        break;
      case 'dark':
      default:
        classes.push(
          'bg-gray-50',
          'text-gray-900',
          'border-gray-200',
          'dark:bg-gray-800/80',
          'dark:text-gray-200',
          'dark:border-gray-700'
        );
        break;
    }

    return classes.filter(Boolean).join(' ');
  });

  readonly badgeClasses = computed(() => {
    const c = this.color();
    switch (c) {
      case 'info':
        return 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-200';
      case 'danger':
        return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-200';
      case 'success':
        return 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-200';
      case 'warning':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-200';
      case 'dark':
      default:
        return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  });

  readonly closeButtonClasses = computed(() => {
    const c = this.color();
    const base = 'ms-auto -mx-1.5 -my-1.5 rounded-lg p-1.5 inline-flex items-center justify-center h-8 w-8 cursor-pointer transition-colors focus:outline-hidden';
    switch (c) {
      case 'info':
        return `${base} text-brand-500 hover:bg-brand-100 hover:text-brand-900 dark:text-brand-300 dark:hover:bg-brand-900/60 dark:hover:text-white`;
      case 'danger':
        return `${base} text-red-500 hover:bg-red-100 hover:text-red-900 dark:text-red-300 dark:hover:bg-red-900/60 dark:hover:text-white`;
      case 'success':
        return `${base} text-green-500 hover:bg-green-100 hover:text-green-900 dark:text-green-300 dark:hover:bg-green-900/60 dark:hover:text-white`;
      case 'warning':
        return `${base} text-orange-500 hover:bg-orange-100 hover:text-orange-900 dark:text-orange-300 dark:hover:bg-orange-900/60 dark:hover:text-white`;
      case 'dark':
      default:
        return `${base} text-gray-500 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white`;
    }
  });

  dismiss(): void {
    this.isVisible.set(false);
    this.dismissed.emit();
  }

  show(): void {
    this.isVisible.set(true);
  }

  toggle(): void {
    this.isVisible.update((v) => !v);
  }
}
