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

    // Figma `ol-download-app-button` (#1146:24595, trục Device × Type):
    //   Light  nền #FFFFFF · viền #E5E7EB · chữ #4A5565
    //   Dark   nền #1E2939 · viền #1E2939 · chữ #FFFFFF
    // Chữ của biến thể Light trước đây dùng #101828, đậm hơn Figma một bậc.
    // Vòng focus giữ bậc số: Figma không bind focus ring cho component này.
    if (t === 'dark') {
      classes.push(
        'bg-dark',
        'border-dark',
        'text-white',
        'hover:bg-dark-strong',
        'focus:ring-gray-500',
      );
    } else if (t === 'light') {
      classes.push(
        'bg-neutral-primary',
        'border-default-medium',
        'text-body',
        'hover:bg-neutral-secondary-medium',
        'focus:ring-gray-200',
      );
    } else {
      // Chế độ auto: token tự đổi theo `.dark` nên không cần cặp `dark:` viết tay.
      classes.push(
        'bg-neutral-primary',
        'border-default-medium',
        'text-body',
        'hover:bg-neutral-secondary-medium',
        'focus:ring-gray-200',
      );
    }

    return classes.join(' ');
  });

  handleClick(event: MouseEvent): void {
    this.btnClick.emit(event);
  }
}
