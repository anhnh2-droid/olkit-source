import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlToast } from './toast.component';
import { OlToastService } from './toast.service';
import { ToastPosition } from './toast.interface';

@Component({
  selector: 'ol-toast-container',
  standalone: true,
  imports: [CommonModule, OlToast],
  /**
   * `OnPush` — 107/108 component trong lib đã có, đây là cái cuối.
   *
   * An toàn vì template gọi `toastService.toasts$()` TRỰC TIẾP (qua
   * `getToastsByPosition`), tức signal được đọc trong ngữ cảnh phản ứng nên
   * Angular tự đánh dấu kiểm tra lại khi nó đổi. Nếu ai đổi sang lưu kết quả
   * vào biến thường rồi đọc biến đó thì `OnPush` sẽ làm toast không hiện —
   * `toast-onpush.spec.ts` khoá lại ca này.
   */
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (position of positions; track position) {
      <div [class]="getContainerClasses(position)">
        @for (toast of getToastsByPosition(position); track toast.id) {
          <ol-toast [config]="toast" (dismiss)="toastService.dismiss(toast.id)" />
        }
      </div>
    }
  `,
  styles: [
    `
      :host {
        pointer-events: none;
      }
      :host > div {
        pointer-events: auto;
      }
    `,
  ],
})
export class OlToastContainer {
  toastService = inject(OlToastService);

  positions: ToastPosition[] = [
    'top-left',
    'top-center',
    'top-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ];

  getToastsByPosition(position: ToastPosition) {
    return this.toastService.toasts$().filter((t) => t.position === position);
  }

  getContainerClasses(position: ToastPosition): string {
    const base = 'fixed z-toast flex flex-col gap-3 p-4';

    const positionClasses: Record<ToastPosition, string> = {
      'top-left': 'top-0 left-0',
      'top-center': 'top-0 left-1/2 -translate-x-1/2',
      'top-right': 'top-0 right-0',
      'bottom-left': 'bottom-0 left-0',
      'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2',
      'bottom-right': 'bottom-0 right-0',
    };

    return `${base} ${positionClasses[position]}`;
  }
}
