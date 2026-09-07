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

    // Corner radius: Square (Figma default 6px = rounded-md) or Pill (rounded-full)
    if (isPill) {
      classes.push('rounded-full');
    } else {
      classes.push('rounded-md');
    }

    // Sizes (Matching Figma node 3283:24168)
    if (s === 'lg') {
      classes.push('text-sm', 'py-1', 'px-2', 'gap-1.5', 'h-6');
    } else {
      // sm (default)
      classes.push('text-xs', 'py-0.5', 'px-1.5', 'gap-1', 'h-5');
    }

    // Themes (Exact Figma color codes)
    switch (t) {
      case 'brand':
        classes.push(
          'bg-[#F5F8FF]',
          'border-[#D2DCFA]',
          'text-[#152147]',
          'dark:bg-blue-950/60',
          'dark:border-blue-800',
          'dark:text-blue-300'
        );
        break;
      case 'danger':
        classes.push(
          'bg-[#FEF0F2]',
          'border-[#FFCCD3]',
          'text-[#8B0836]',
          'dark:bg-rose-950/60',
          'dark:border-rose-900',
          'dark:text-rose-300'
        );
        break;
      case 'warning':
        classes.push(
          'bg-[#FFF8F1]',
          'border-[#FCD9BD]',
          'text-[#771D1D]',
          'dark:bg-amber-950/60',
          'dark:border-amber-900',
          'dark:text-amber-300'
        );
        break;
      case 'success':
        classes.push(
          'bg-[#ECFDF5]',
          'border-[#A4F4CF]',
          'text-[#004F3B]',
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
          'dark:bg-slate-900',
          'dark:border-slate-700',
          'dark:text-slate-200'
        );
        break;
      case 'gray':
      default:
        classes.push(
          'bg-[#F9FAFB]',
          'border-default',
          'text-[#4A5565]',
          'dark:bg-slate-800',
          'dark:border-slate-700',
          'dark:text-slate-300'
        );
        break;
    }

    return classes.join(' ');
  });

  readonly dotClasses = computed(() => {
    const t = this.normalizedTheme();
    switch (t) {
      case 'brand':
        return 'bg-[#2B4182] dark:bg-blue-400';
      case 'danger':
        return 'bg-[#C70036] dark:bg-rose-400';
      case 'warning':
        return 'bg-[#FF5A1F] dark:bg-amber-400';
      case 'success':
        return 'bg-[#007A55] dark:bg-emerald-400';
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

