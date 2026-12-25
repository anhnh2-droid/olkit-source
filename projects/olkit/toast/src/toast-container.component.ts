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
  /**
   * `@if` quanh mỗi vùng: KHÔNG render `<div>` khi vùng đó không có toast.
   *
   * Trước đây sáu `<div>` vị trí luôn tồn tại. Chúng có `p-4`, nên một vùng
   * rỗng vẫn là hộp **32×32** `fixed` ở đúng vị trí của nó, và `:host > div`
   * đặt `pointer-events: auto` cho nó — tức một ô vô hình hứng chuột.
   *
   * Đo ở 375×812 trên `/demo/layout`: vùng `bottom-center` rỗng đè lên ô giữa
   * của navbar đáy, `elementFromPoint` tại tâm ô "Lịch học" trả về chính cái
   * div toast, ô đó bấm không ăn. Không có toast nào hiện nên nhìn màn hình
   * không thấy gì bất thường.
   */
  template: `
    @for (position of positions; track position) {
      @if (getToastsByPosition(position); as toasts) {
        @if (toasts.length > 0) {
          <div
            [class]="getContainerClasses(position)"
            [style.--toast-from]="leaveTo(position)"
            animate.leave="ol-toast-region-leave"
          >
            @for (toast of toasts; track toast.id) {
              <ol-toast
                [config]="toast"
                (dismiss)="toastService.dismiss(toast.id)"
                (pausedChange)="
                  $event ? toastService.pause(toast.id) : toastService.resume(toast.id)
                "
                animate.enter="ol-toast-enter"
                animate.leave="ol-toast-leave"
              />
            }
          </div>
        }
      }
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
      /*
       * Đặt ở đây chứ không trong ol-toast: Angular chỉ chờ hoạt họa của phần
       * tử BỊ GỠ. Còn thông báo khác thì đó là ol-toast, hết thông báo thì là
       * cả vùng.
       */
      .ol-toast-region-leave {
        pointer-events: none !important;
        animation: ol-toast-out 220ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      /*
       * Còn thông báo khác: vừa bay ra vừa co chiều cao, nên các thông báo còn
       * lại trượt vào chỗ trống thay vì giật. Lúc vào thì nở ra, cùng lý do.
       * \`minmax(0, …)\` với \`align-items: start\`: chỉ chỗ chứa co, thông báo giữ
       * nguyên chiều cao để quãng bay 120% tính đúng.
       * Lề âm 0.75rem trừ đúng \`gap-3\` của vùng.
       */
      .ol-toast-enter,
      .ol-toast-leave {
        display: grid;
        align-items: start;
      }
      .ol-toast-enter {
        animation: ol-toast-grow 300ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ol-toast-leave {
        pointer-events: none !important;
        /* Phần bay ra nằm ở \`:host(.ol-toast-leave)\` của ol-toast; đây phải dài hơn nó. */
        animation: ol-toast-shrink 300ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes ol-toast-out {
        to {
          opacity: 0;
          transform: var(--toast-from);
        }
      }
      @keyframes ol-toast-grow {
        from {
          grid-template-rows: minmax(0, 0fr);
          margin-bottom: -0.75rem;
        }
        to {
          grid-template-rows: minmax(0, 1fr);
          margin-bottom: 0;
        }
      }
      @keyframes ol-toast-shrink {
        from {
          grid-template-rows: minmax(0, 1fr);
          margin-bottom: 0;
        }
        to {
          grid-template-rows: minmax(0, 0fr);
          margin-bottom: -0.75rem;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .ol-toast-region-leave {
          --toast-from: none;
        }
        .ol-toast-enter {
          animation: none;
        }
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

  /** Bay ra đúng mép đã bay vào — cùng hướng với `OlToast.slideFrom`. */
  leaveTo(position: ToastPosition): string {
    if (position === 'top-center') return 'translateY(-120%)';
    if (position === 'bottom-center') return 'translateY(120%)';
    return position.endsWith('left') ? 'translateX(-100%)' : 'translateX(100%)';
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
