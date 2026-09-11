import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  OnDestroy,
  output,
} from '@angular/core';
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
        return 'bg-success-soft text-fg-success-strong';
      case 'danger':
        return 'bg-danger-soft text-fg-danger-strong';
      case 'warning':
        return 'bg-warning-soft text-fg-warning';
      case 'info':
        return 'bg-brand-softer text-fg-brand-strong';
      case 'default':
      default:
        return 'bg-neutral-tertiary text-body';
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
