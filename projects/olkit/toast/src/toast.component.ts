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
import { OlIcon } from '@edmicro/olkit-icons';
import { Toast } from './toast.interface';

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
  neutral: 'bg-neutral-primary-medium text-heading border-default-medium',
};

/** Figma không định nghĩa thanh tiến trình theo type; dùng cùng họ token với
 * TYPE_CLASSES ở trên để hai thứ không trôi khỏi nhau. */
const PROGRESS_BAR_CLASSES: Record<string, string> = {
  success: 'bg-success-strong',
  danger: 'bg-danger-surface',
  warning: 'bg-warning-strong',
  info: 'bg-brand',
  neutral: 'bg-neutral-quaternary',
};

/**
 * `exclamation-circle` và `exclamation-triangle` KHÔNG tồn tại trong bất kỳ
 * registry nào (tra 4 bộ, 13.179 khoá). Icon không tra được thì
 * `OlIconService` rơi về mặc định, nên toast lỗi hiện DẤU TÍCH — sai nghĩa
 * hoàn toàn, tệ hơn cả icon trống. Đo /toast (2026-09-16): toast
 * `type: 'danger'` render `check-circle`.
 *
 * Dùng đúng cặp mà `ol-alert` đã dùng: `danger-circle` / `danger-triangle`.
 */
const AUTO_ICONS: Record<string, string> = {
  success: 'check-circle',
  danger: 'danger-circle',
  warning: 'danger-triangle',
  info: 'info-circle',
  neutral: 'info-circle',
};

const ICON_CLASSES: Record<string, string> = {
  success: 'text-fg-success',
  danger: 'text-fg-danger',
  warning: 'text-fg-warning',
  info: 'text-fg-brand',
  neutral: 'text-body',
};

@Component({
  selector: 'ol-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, OlIcon],
  templateUrl: './toast.component.html',
  styles: [
    `
      @import './styles/animations.css';
    `,
  ],
})
export class OlToast implements OnInit, OnDestroy {
  readonly config = input.required<Toast>();

  /**
   * Bậc thẻ tiêu đề (`<h1>`..`<h6>`). Mặc định **4** để giữ nguyên hành vi cũ.
   *
   * Trước đây `<h4>` bị khoá cứng, nên đặt component sau `<h2>` của trang là
   * nhảy bậc và nơi gọi không sửa được.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(4);
  readonly dismiss = output<void>();

  // Progress bar
  progress = signal(100);
  private progressInterval?: ReturnType<typeof setInterval>;
  private isPaused = false;

  // Computed
  toastClasses = computed(() => {
    const type = this.config().type || 'neutral';
    const baseClasses =
      'relative overflow-hidden rounded-md border shadow-lg min-w-[320px] max-w-md';
    return `${baseClasses} ${TYPE_CLASSES[type]}`;
  });

  /** Hướng bay vào và bay ra: từ mép gần nhất của vị trí đang đặt. */
  readonly slideFrom = computed(() => {
    const position = this.config().position ?? 'top-right';
    if (position === 'top-center') return 'translateY(-120%)';
    if (position === 'bottom-center') return 'translateY(120%)';
    return position.endsWith('left') ? 'translateX(-100%)' : 'translateX(100%)';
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
        this.progress.update((v) => Math.max(0, v - decrement));
      }
    }, interval);
  }
}
