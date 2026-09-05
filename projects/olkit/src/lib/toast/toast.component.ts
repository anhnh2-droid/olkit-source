import { ChangeDetectionStrategy, Component, computed, effect, input, model, OnDestroy, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ToastType = 'success' | 'danger' | 'warning' | 'info' | 'default';

@Component({
  selector: 'ol-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class ToastComponent implements OnDestroy {
  readonly type = input<ToastType>('default');
  readonly dismissible = input<boolean>(true);
  readonly duration = input<number>(0); // 0 = no auto-dismiss

  readonly isVisible = model<boolean>(true);

  readonly closed = output<void>();

  private timerId: any = null;

  constructor() {
    effect(() => {
      const dur = this.duration();
      const visible = this.isVisible();
      if (visible && dur > 0) {
        this.clearTimer();
        this.timerId = setTimeout(() => {
          this.dismiss();
        }, dur);
      }
    });
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  readonly iconContainerClasses = computed(() => {
    switch (this.type()) {
      case 'success':
        return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300';
      case 'danger':
        return 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300';
      case 'warning':
        return 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300';
      case 'info':
        return 'bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-300';
      case 'default':
      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
    }
  });

  dismiss(): void {
    this.clearTimer();
    this.isVisible.set(false);
    this.closed.emit();
  }

  show(): void {
    this.isVisible.set(true);
  }

  toggle(): void {
    if (this.isVisible()) {
      this.dismiss();
    } else {
      this.show();
    }
  }
}
