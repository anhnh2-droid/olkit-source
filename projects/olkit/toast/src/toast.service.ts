import { Service, signal } from '@angular/core';
import { Toast, ToastConfig, ToastPosition } from './toast.interface';

@Service()
export class OlToastService {
  private toasts = signal<Toast[]>([]);
  private maxToasts = 5;
  private defaultDuration = 5000;
  /** Giờ tắt của từng toast; `timer` trống là đang dừng vì con trỏ ở trên toast. */
  private timers = new Map<
    string,
    { timer?: ReturnType<typeof setTimeout>; startedAt: number; remaining: number }
  >();

  // Public readonly signal
  readonly toasts$ = this.toasts.asReadonly();

  // Public API
  show(config: ToastConfig): string {
    const toast: Toast = {
      id: config.id || this.generateId(),
      type: config.type || 'neutral',
      message: config.message,
      title: config.title,
      duration: config.duration ?? this.defaultDuration,
      position: config.position || 'top-right',
      showProgress: config.showProgress ?? true,
      dismissible: config.dismissible ?? true,
      icon: config.icon ?? true,
      actionLabel: config.actionLabel,
      onAction: config.onAction,
      avatar: config.avatar,
      createdAt: Date.now(),
    };

    this.addToast(toast);

    if (toast.duration !== undefined && toast.duration > 0) {
      this.startTimer(toast.id, toast.duration);
    }

    return toast.id;
  }

  success(message: string, config?: Partial<ToastConfig>): string {
    return this.show({ ...config, message, type: 'success' });
  }

  error(message: string, config?: Partial<ToastConfig>): string {
    return this.show({ ...config, message, type: 'danger' });
  }

  warning(message: string, config?: Partial<ToastConfig>): string {
    return this.show({ ...config, message, type: 'warning' });
  }

  info(message: string, config?: Partial<ToastConfig>): string {
    return this.show({ ...config, message, type: 'info' });
  }

  dismiss(id: string): void {
    this.stopTimer(id);
    this.toasts.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  clear(position?: ToastPosition): void {
    if (position) {
      this.toasts.update((toasts) => toasts.filter((t) => t.position !== position));
    } else {
      this.toasts.set([]);
    }
    const left = new Set(this.toasts().map((t) => t.id));
    for (const id of [...this.timers.keys()]) if (!left.has(id)) this.stopTimer(id);
  }

  /** Dừng giờ tắt (con trỏ đang ở trên toast). */
  pause(id: string): void {
    const entry = this.timers.get(id);
    if (!entry?.timer) return;
    clearTimeout(entry.timer);
    entry.timer = undefined;
    entry.remaining = Math.max(0, entry.remaining - (Date.now() - entry.startedAt));
  }

  /** Chạy tiếp phần thời gian còn lại. */
  resume(id: string): void {
    const entry = this.timers.get(id);
    if (entry && !entry.timer) this.startTimer(id, entry.remaining);
  }

  private addToast(toast: Toast): void {
    this.stopTimer(toast.id);
    this.toasts.update((toasts) => {
      // Trùng `id`: đổi nội dung tại chỗ, không thêm toast thứ hai.
      if (toasts.some((t) => t.id === toast.id)) {
        return toasts.map((t) => (t.id === toast.id ? toast : t));
      }
      const existing = [...toasts];

      // Filter by position and limit
      const samePosition = existing.filter((t) => t.position === toast.position);
      if (samePosition.length >= this.maxToasts) {
        // Remove oldest
        const oldest = samePosition[0];
        existing.splice(existing.indexOf(oldest), 1);
        this.stopTimer(oldest.id);
      }

      return [...existing, toast];
    });
  }

  private startTimer(id: string, remaining: number): void {
    const timer = setTimeout(() => this.dismiss(id), remaining);
    this.timers.set(id, { timer, startedAt: Date.now(), remaining });
  }

  private stopTimer(id: string): void {
    clearTimeout(this.timers.get(id)?.timer);
    this.timers.delete(id);
  }

  private generateId(): string {
    return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
