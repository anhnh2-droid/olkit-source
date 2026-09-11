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
import { Toast } from './ol-toast.interface';

/**
 * Bảng màu theo ol-toast trên Figma. Hai loại có màu trạng thái là Warning
 * (bg-warning-soft / text-fg-warning / border-warning-subtle) và Error
 * (bg-danger-soft / text-fg-danger-strong / border-danger-subtle); các loại
 * còn lại nền trắng. Success và Info Figma chưa có nên suy theo cùng công
 * thức. Dùng token semantic nên không cần class dark:* viết tay và màu đổi
 * được theo cả 4 theme phụ — trước đây warning lấy thang amber (vàng) trong
 * khi Figma dùng orange (cam).
 */
const TYPE_CLASSES: Record<string, string> = {
  success: 'bg-success-soft text-fg-success-strong border-success-subtle',
  danger: 'bg-danger-soft text-fg-danger-strong border-danger-subtle',
  warning: 'bg-warning-soft text-fg-warning border-warning-subtle',
  info: 'bg-brand-softer text-fg-brand-strong border-brand-subtle',
  neutral: 'bg-white text-heading border-default',
};

const PROGRESS_BAR_CLASSES: Record<string, string> = {
  success: 'bg-emerald-500/80 dark:bg-emerald-400/80',
  danger: 'bg-rose-500/80 dark:bg-rose-400/80',
  warning: 'bg-yellow-400/80 dark:bg-yellow-500/80',
  info: 'bg-brand-500/80 dark:bg-brand-400/80',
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
  warning: 'text-yellow-800 dark:text-yellow-300',
  info: 'text-brand-700 dark:text-brand-400',
  neutral: 'text-body',
};

@Component({
  selector: 'ol-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './ol-toast.component.html',
  styles: [`
    @import '../shared/styles/animations.css';
  `],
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
