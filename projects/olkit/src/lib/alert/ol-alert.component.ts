import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { IconComponent } from '../icon/icon.component';

export type AlertType = 'info' | 'success' | 'warning' | 'danger' | 'neutral';
export type AlertVariant = 'subtle' | 'solid' | 'bordered' | 'accent-left';
export type AlertRounded = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

const AUTO_ICONS: Record<AlertType, string> = {
  info: 'info-circle',
  success: 'check-circle',
  warning: 'exclamation-circle',
  danger: 'exclamation-triangle',
  neutral: 'info-circle',
};

@Component({
  selector: 'ol-alert',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './ol-alert.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
  animations: [
    trigger('fadeOut', [
      transition(':leave', [
        animate(
          '300ms ease-out',
          style({
            opacity: 0,
            transform: 'translateY(-8px)',
          })
        ),
      ]),
    ]),
  ],
})
export class OlAlertComponent {
  // Inputs
  readonly type = input<AlertType>('info');
  readonly variant = input<AlertVariant>('subtle');
  readonly title = input<string>('');
  readonly icon = input<string | boolean>(true);
  readonly dismissible = input<boolean>(false);
  readonly rounded = input<AlertRounded>('lg');

  // Outputs
  readonly onDismiss = output<void>();

  // State
  readonly visible = signal(true);

  // Computed: Show icon
  readonly showIcon = computed(() => {
    const iconValue = this.icon();
    return iconValue !== false;
  });

  // Computed: Icon name
  readonly iconName = computed(() => {
    const iconValue = this.icon();
    const alertType = this.type();

    if (typeof iconValue === 'string') {
      return iconValue;
    }

    if (iconValue === true) {
      return AUTO_ICONS[alertType];
    }

    return AUTO_ICONS[alertType];
  });

  // Computed: Alert container classes
  readonly alertClasses = computed(() => {
    const alertType = this.type();
    const alertVariant = this.variant();
    const roundedValue = this.rounded();

    const classes: string[] = ['relative', 'p-4', 'border'];

    // Rounded classes
    switch (roundedValue) {
      case 'none':
        break;
      case 'sm':
        classes.push('rounded-sm');
        break;
      case 'md':
        classes.push('rounded-md');
        break;
      case 'lg':
        classes.push('rounded-lg');
        break;
      case 'xl':
        classes.push('rounded-xl');
        break;
      case 'full':
        classes.push('rounded-full');
        break;
    }

    // Variant-specific styling
    if (alertVariant === 'accent-left') {
      classes.push('border-l-4');
    }

    if (alertVariant === 'solid') {
      classes.push('shadow-sm');
    }

    // Type & Variant color mapping
    this.applyColorClasses(classes, alertType, alertVariant);

    return classes.join(' ');
  });

  // Computed: Icon color classes
  readonly iconClasses = computed(() => {
    const alertType = this.type();
    const alertVariant = this.variant();

    const classes: string[] = ['shrink-0'];

    if (alertVariant === 'solid') {
      classes.push('text-white', 'dark:text-white');
      return classes.join(' ');
    }

    // Icon colors for non-solid variants
    switch (alertType) {
      case 'success':
        classes.push('text-emerald-600', 'dark:text-emerald-400');
        break;
      case 'warning':
        classes.push('text-amber-600', 'dark:text-amber-400');
        break;
      case 'danger':
        classes.push('text-rose-600', 'dark:text-rose-400');
        break;
      case 'info':
        classes.push('text-brand-600', 'dark:text-brand-400');
        break;
      case 'neutral':
        classes.push('text-gray-600', 'dark:text-gray-400');
        break;
    }

    return classes.join(' ');
  });

  // Computed: Close button classes
  readonly closeButtonClasses = computed(() => {
    const alertType = this.type();
    const alertVariant = this.variant();

    const base =
      'ms-auto -mx-1.5 -my-1.5 rounded-lg p-1.5 inline-flex items-center justify-center shrink-0 transition-colors focus:outline-none focus:ring-2';

    if (alertVariant === 'solid') {
      return `${base} text-white/80 hover:text-white hover:bg-white/20 focus:ring-white/50`;
    }

    switch (alertType) {
      case 'success':
        return `${base} text-emerald-600 hover:bg-emerald-100 focus:ring-emerald-200 dark:text-emerald-400 dark:hover:bg-emerald-900/30 dark:focus:ring-emerald-800`;
      case 'warning':
        return `${base} text-amber-600 hover:bg-amber-100 focus:ring-amber-200 dark:text-amber-400 dark:hover:bg-amber-900/30 dark:focus:ring-amber-800`;
      case 'danger':
        return `${base} text-rose-600 hover:bg-rose-100 focus:ring-rose-200 dark:text-rose-400 dark:hover:bg-rose-900/30 dark:focus:ring-rose-800`;
      case 'info':
        return `${base} text-brand-600 hover:bg-brand-100 focus:ring-brand-200 dark:text-brand-400 dark:hover:bg-brand-900/30 dark:focus:ring-brand-800`;
      case 'neutral':
      default:
        return `${base} text-gray-600 hover:bg-gray-100 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-slate-700 dark:focus:ring-slate-600`;
    }
  });

  // Helper: Apply color classes based on type and variant
  private applyColorClasses(
    classes: string[],
    alertType: AlertType,
    alertVariant: AlertVariant
  ): void {
    if (alertVariant === 'solid') {
      this.applySolidColors(classes, alertType);
    } else if (alertVariant === 'bordered') {
      this.applyBorderedColors(classes, alertType);
    } else {
      // subtle and accent-left share same colors
      this.applySubtleColors(classes, alertType);
    }
  }

  private applySubtleColors(classes: string[], alertType: AlertType): void {
    switch (alertType) {
      case 'success':
        classes.push(
          'bg-emerald-50',
          'text-emerald-800',
          'border-emerald-200',
          'dark:bg-emerald-950/40',
          'dark:text-emerald-300',
          'dark:border-emerald-900'
        );
        break;
      case 'warning':
        classes.push(
          'bg-amber-50',
          'text-amber-800',
          'border-amber-200',
          'dark:bg-amber-950/40',
          'dark:text-amber-300',
          'dark:border-amber-900'
        );
        break;
      case 'danger':
        classes.push(
          'bg-rose-50',
          'text-rose-800',
          'border-rose-200',
          'dark:bg-rose-950/40',
          'dark:text-rose-300',
          'dark:border-rose-900'
        );
        break;
      case 'info':
        classes.push(
          'bg-brand-50',
          'text-brand-800',
          'border-brand-200',
          'dark:bg-brand-950/40',
          'dark:text-brand-300',
          'dark:border-brand-900'
        );
        break;
      case 'neutral':
        classes.push(
          'bg-gray-50',
          'text-gray-800',
          'border-gray-200',
          'dark:bg-slate-800',
          'dark:text-slate-100',
          'dark:border-slate-700'
        );
        break;
    }
  }

  private applySolidColors(classes: string[], alertType: AlertType): void {
    // Remove default border class for solid
    const borderIndex = classes.indexOf('border');
    if (borderIndex > -1) {
      classes.splice(borderIndex, 1);
    }

    classes.push('border-transparent', 'text-white');

    switch (alertType) {
      case 'success':
        classes.push('bg-emerald-600', 'dark:bg-emerald-600');
        break;
      case 'warning':
        classes.push('bg-amber-600', 'dark:bg-amber-600');
        break;
      case 'danger':
        classes.push('bg-rose-600', 'dark:bg-rose-600');
        break;
      case 'info':
        classes.push('bg-brand-600', 'dark:bg-brand-600');
        break;
      case 'neutral':
        classes.push('bg-gray-600', 'dark:bg-slate-600');
        break;
    }
  }

  private applyBorderedColors(classes: string[], alertType: AlertType): void {
    classes.push('bg-white', 'dark:bg-slate-900', 'border-2');

    switch (alertType) {
      case 'success':
        classes.push(
          'text-emerald-800',
          'border-emerald-500',
          'dark:text-emerald-300',
          'dark:border-emerald-600'
        );
        break;
      case 'warning':
        classes.push(
          'text-amber-800',
          'border-amber-500',
          'dark:text-amber-300',
          'dark:border-amber-600'
        );
        break;
      case 'danger':
        classes.push(
          'text-rose-800',
          'border-rose-500',
          'dark:text-rose-300',
          'dark:border-rose-600'
        );
        break;
      case 'info':
        classes.push(
          'text-brand-800',
          'border-brand-500',
          'dark:text-brand-300',
          'dark:border-brand-600'
        );
        break;
      case 'neutral':
        classes.push(
          'text-gray-800',
          'border-gray-500',
          'dark:text-slate-100',
          'dark:border-slate-600'
        );
        break;
    }
  }

  // Methods
  dismiss(): void {
    this.visible.set(false);

    // Emit after animation completes (300ms)
    setTimeout(() => {
      this.onDismiss.emit();
    }, 300);
  }
}
