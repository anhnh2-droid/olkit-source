import {
  Component,
  ChangeDetectionStrategy,
  OnInit,
  OnDestroy,
  computed,
  signal,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  trigger,
  transition,
  style,
  animate,
} from '@angular/animations';
import { Toast } from './ol-toast.interface';

const TYPE_CLASSES: Record<string, string> = {
  success:
    'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-100',
  danger:
    'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/40 dark:text-rose-100',
  warning:
    'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-100',
  info: 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/40 dark:text-blue-100',
  neutral:
    'bg-white text-gray-900 border-gray-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700',
};

const PROGRESS_BAR_CLASSES: Record<string, string> = {
  success: 'bg-emerald-500/80 dark:bg-emerald-400/80',
  danger: 'bg-rose-500/80 dark:bg-rose-400/80',
  warning: 'bg-amber-500/80 dark:bg-amber-400/80',
  info: 'bg-blue-500/80 dark:bg-blue-400/80',
  neutral: 'bg-gray-400/80 dark:bg-gray-500/80',
};

const AUTO_ICONS: Record<string, string> = {
  success: 'check-circle',
  danger: 'exclamation-circle',
  warning: 'exclamation-triangle',
  info: 'info-circle',
  neutral: 'info-circle',
};

const ICON_CLASSES: Record<string, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  danger: 'text-rose-600 dark:text-rose-400',
  warning: 'text-amber-600 dark:text-amber-400',
  info: 'text-blue-600 dark:text-blue-400',
  neutral: 'text-gray-600 dark:text-gray-400',
};

@Component({
  selector: 'ol-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './ol-toast.component.html',
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(100%)', opacity: 0 }),
        animate(
          '300ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ transform: 'translateX(0)', opacity: 1 })
        ),
      ]),
      transition(':leave', [
        animate(
          '200ms cubic-bezier(0.4, 0, 0.6, 1)',
          style({ transform: 'translateX(100%)', opacity: 0 })
        ),
      ]),
    ]),
  ],
})
export class OlToastComponent implements OnInit, OnDestroy {
  config = input.required<Toast>();
  dismiss = output<void>();

  // Progress bar
  progress = signal(100);
  private progressInterval?: ReturnType<typeof setInterval>;
  private isPaused = false;

  // Computed
  toastClasses = computed(() => {
    const type = this.config().type || 'neutral';
    const baseClasses = 'relative overflow-hidden rounded-xl border shadow-lg min-w-[320px] max-w-md';
    return `${baseClasses} ${TYPE_CLASSES[type]}`;
  });

  showIcon = computed(() => {
    const config = this.config();
    return !config.avatar && config.icon !== false;
  });

  iconName = computed(() => {
    const icon = this.config().icon;
    const type = this.config().type || 'neutral';

    if (icon === true || icon === undefined) {
      return AUTO_ICONS[type];
    }
    return icon as string;
  });

  iconClasses = computed(() => {
    const type = this.config().type || 'neutral';
    return ICON_CLASSES[type];
  });

  progressBarClasses = computed(() => {
    const type = this.config().type || 'neutral';
    return PROGRESS_BAR_CLASSES[type];
  });

  ngOnInit(): void {
    const duration = this.config().duration;
    if (duration && duration > 0 && this.config().showProgress) {
      this.startProgress(duration);
    }
  }

  ngOnDestroy(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
  }

  onMouseEnter(): void {
    this.isPaused = true;
  }

  onMouseLeave(): void {
    this.isPaused = false;
  }

  handleDismiss(): void {
    this.dismiss.emit();
  }

  handleAction(): void {
    const onAction = this.config().onAction;
    if (onAction) {
      onAction();
    }
    this.dismiss.emit();
  }

  private startProgress(duration: number): void {
    const interval = 50; // Update every 50ms
    const decrement = (100 / duration) * interval;

    this.progressInterval = setInterval(() => {
      if (!this.isPaused) {
        this.progress.update(v => Math.max(0, v - decrement));
      }
    }, interval);
  }
}
