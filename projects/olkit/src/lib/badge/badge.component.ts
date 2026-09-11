import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';
import { AvatarComponent } from '../avatar/avatar.component';

export type BadgeTheme =
  | 'brand'
  | 'gray'
  | 'white'
  | 'danger'
  | 'warning'
  | 'success'
  | 'default'
  | 'dark'
  | 'red'
  | 'yellow'
  | 'green';

export type BadgeSize = 'sm' | 'lg' | 'xs';
export type BadgeShape = 'square' | 'pill';
export type BadgeType = 'default' | 'dot' | 'icon' | 'avatar' | 'loader' | 'secondary';

@Component({
  selector: 'ol-badge',
  standalone: true,
  imports: [CommonModule, IconComponent, AvatarComponent],
  templateUrl: './badge.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'inline-flex align-middle max-w-full min-w-0',
  },
})
export class BadgeComponent {
  readonly theme = input<BadgeTheme>('gray');
  readonly color = input<BadgeTheme>('gray'); // alias for theme
  readonly size = input<BadgeSize>('sm');
  readonly shape = input<BadgeShape>('square');
  readonly rounded = input<boolean>(false); // alias for shape === 'pill'
  readonly type = input<BadgeType>('default');

  readonly dot = input<boolean>(false);
  readonly leftIcon = input<string | null>(null);
  readonly rightIcon = input<string | null>(null);
  readonly avatar = input<string | null>(null);
  readonly avatarText = input<string | null>(null);
  readonly secondaryText = input<string | null>(null);
  readonly loading = input<boolean>(false);
  readonly removable = input<boolean>(false);
  readonly href = input<string | null>(null);

  readonly dismiss = output<MouseEvent>();

  readonly normalizedTheme = computed<string>(() => {
    const raw = (this.theme() !== 'gray' ? this.theme() : this.color()).toLowerCase();
    switch (raw) {
      case 'red':
        return 'danger';
      case 'green':
        return 'success';
      case 'yellow':
        return 'warning';
      case 'default':
        return 'brand';
      case 'dark':
        return 'gray';
      default:
        return raw;
    }
  });

  readonly isPill = computed<boolean>(() => {
    return this.shape() === 'pill' || this.rounded();
  });

  readonly badgeClasses = computed(() => {
    const t = this.normalizedTheme();
    const s = this.size();
    const isPill = this.isPill();

    const classes: string[] = [
      'inline-flex',
      'items-center',
      'justify-center',
      'font-medium',
      'border',
      'leading-none',
      'select-none',
      'whitespace-nowrap',
      'max-w-full',
      'min-w-0',
      'overflow-hidden',
    ];

    // Bo góc: Figma ol-badge dùng 6px, tức --radius-sm. Trước đây dùng
    // rounded-md (12px) — comment cũ ghi nhầm "6px = rounded-md".
    if (isPill) {
      classes.push('rounded-full');
    } else {
      classes.push('rounded-sm');
    }

    // Sizes (Matching Figma node 3283:24168)
    if (s === 'lg') {
      // Figma lg: cao 28px, padding ngang 6px (trước đây 24px / 8px)
      classes.push('text-sm', 'py-1', 'px-1.5', 'gap-1.5', 'h-7');
    } else {
      // Figma sm: cao 20px, padding 6/2px
      classes.push('text-xs', 'py-0.5', 'px-1.5', 'gap-1', 'h-5');
    }

    // Themes (Exact Figma color codes)
    switch (t) {
      case 'brand':
        classes.push(
          'bg-brand-50',
          'border-brand-200',
          'text-brand-900',
          'dark:bg-brand-950/60',
          'dark:border-brand-800',
          'dark:text-brand-300'
        );
        break;
      case 'danger':
        classes.push(
          'bg-red-50',
          'border-red-200',
          'text-red-900',
          'dark:bg-rose-950/60',
          'dark:border-rose-900',
          'dark:text-rose-300'
        );
        break;
      case 'warning':
        classes.push(
          'bg-yellow-50',
          'border-yellow-200',
          'text-yellow-800',
          'dark:bg-yellow-950/60',
          'dark:border-yellow-900',
          'dark:text-yellow-300'
        );
        break;
      case 'success':
        classes.push(
          'bg-green-50',
          'border-green-200',
          'text-green-900',
          'dark:bg-emerald-950/60',
          'dark:border-emerald-900',
          'dark:text-emerald-300'
        );
        break;
      case 'white':
        classes.push(
          'bg-white',
          'border-default',
          'text-heading',
          'dark:bg-gray-900',
          'dark:border-gray-700',
          'dark:text-gray-200'
        );
        break;
      case 'gray':
      default:
        classes.push(
          'bg-gray-50',
          'border-default',
          // Figma dùng text-heading (#101828); trước đây gray-600 (#4A5565) nhạt hơn
          'text-heading',
          'dark:bg-gray-800',
          'dark:border-gray-700',
          'dark:text-gray-300'
        );
        break;
    }

    return classes.join(' ');
  });

  readonly dotClasses = computed(() => {
    const t = this.normalizedTheme();
    switch (t) {
      case 'brand':
        return 'bg-brand-700 dark:bg-brand-400';
      case 'danger':
        return 'bg-red-700 dark:bg-rose-400';
      case 'warning':
        return 'bg-yellow-400 dark:bg-yellow-500';
      case 'success':
        return 'bg-green-700 dark:bg-emerald-400';
      case 'white':
        return 'bg-gray-700 dark:bg-gray-300';
      case 'gray':
      default:
        return 'bg-gray-500 dark:bg-gray-400';
    }
  });

  onDismiss(event: MouseEvent): void {
    event.stopPropagation();
    this.dismiss.emit(event);
  }
}

