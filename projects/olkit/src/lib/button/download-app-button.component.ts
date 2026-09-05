import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AppDevice = 'appstore' | 'googleplay' | 'google-play';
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
      'transition-all',
      'duration-150',
      'cursor-pointer',
      'select-none',
      'shadow-xs',
      'focus:outline-none',
      'focus:ring-2',
    ];

    if (t === 'dark') {
      classes.push(
        'bg-[#1E293B]',
        'border-[#1E293B]',
        'text-white',
        'hover:bg-[#0F172A]',
        'focus:ring-slate-500'
      );
    } else if (t === 'light') {
      classes.push(
        'bg-white',
        'border-slate-200',
        'text-slate-900',
        'hover:bg-slate-50',
        'focus:ring-slate-200'
      );
    } else {
      // auto mode: responsive to Tailwind dark mode class
      classes.push(
        'bg-white',
        'border-slate-200',
        'text-slate-900',
        'hover:bg-slate-50',
        'focus:ring-slate-200',
        'dark:bg-[#1E293B]',
        'dark:border-[#1E293B]',
        'dark:text-white',
        'dark:hover:bg-[#0F172A]',
        'dark:focus:ring-slate-500'
      );
    }

    return classes.join(' ');
  });

  handleClick(event: MouseEvent): void {
    this.btnClick.emit(event);
  }
}
