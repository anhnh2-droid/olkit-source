import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AppDevice = 'appstore' | 'googleplay' | 'google-play' | 'apple' | 'google';
export type AppTheme = 'light' | 'dark' | 'auto';

@Component({
  selector: 'ol-download-app-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './download-app-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-block',
  },
})
export class DownloadAppButtonComponent {
  readonly store = input<AppDevice>('appstore');
  readonly theme = input<AppTheme>('auto');
  readonly href = input<string>('#');
  readonly target = input<string>('_blank');

  readonly btnClick = output<MouseEvent>();

  readonly buttonClasses = computed(() => {
    const t = this.theme();
    const classes = [
      'inline-flex',
      'items-center',
      'gap-3.5',
      'px-5',
      'py-3',
      'rounded-2xl',
      'border',
      'cursor-pointer',
      'select-none',
      'shadow-xs',
      'focus:outline-hidden',
      'focus:ring-2',
    ];

    if (t === 'dark') {
      classes.push(
        'bg-gray-800',
        'border-gray-800',
        'text-white',
        'hover:bg-gray-900',
        'focus:ring-gray-500'
      );
    } else if (t === 'light') {
      classes.push(
        'bg-white',
        'border-gray-200',
        'text-gray-900',
        'hover:bg-gray-50',
        'focus:ring-gray-200'
      );
    } else {
      // auto mode: responsive to Tailwind dark mode class
      classes.push(
        'bg-white',
        'border-gray-200',
        'text-gray-900',
        'hover:bg-gray-50',
        'focus:ring-gray-200',
        'dark:bg-gray-800',
        'dark:border-gray-800',
        'dark:text-white',
        'dark:hover:bg-gray-900',
        'dark:focus:ring-gray-500'
      );
    }

    return classes.join(' ');
  });

  handleClick(event: MouseEvent): void {
    this.btnClick.emit(event);
  }
}
