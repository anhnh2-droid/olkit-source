import { Injectable, signal } from '@angular/core';
import { Toast, ToastConfig, ToastPosition } from './ol-toast.interface';

@Injectable({ providedIn: 'root' })
export class OlToastService {
  private toasts = signal<Toast[]>([]);
  private maxToasts = 5;
  private defaultDuration = 5000;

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
      this.scheduleAutoDismiss(toast.id, toast.duration);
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
    this.toasts.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  clear(position?: ToastPosition): void {
    if (position) {
      this.toasts.update((toasts) => toasts.filter((t) => t.position !== position));
    } else {
      this.toasts.set([]);
    }
  }

  private addToast(toast: Toast): void {
    this.toasts.update((toasts) => {
      const existing = [...toasts];

      // Filter by position and limit
      const samePosition = existing.filter((t) => t.position === toast.position);
      if (samePosition.length >= this.maxToasts) {
        // Remove oldest
        const oldest = samePosition[0];
        existing.splice(existing.indexOf(oldest), 1);
      }

      return [...existing, toast];
    });
  }

  private scheduleAutoDismiss(id: string, duration: number): void {
    setTimeout(() => this.dismiss(id), duration);
  }

  private generateId(): string {
    return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
