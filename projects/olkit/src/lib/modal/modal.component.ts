import {
  ChangeDetectionStrategy,
  contentChild,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';
/**
 * Chỉ dùng làm KHOÁ cho `contentChild`, không đưa vào `imports` của component.
 * `modal-header` không import ngược lại `modal` nên không có vòng lặp.
 */
import { OlModalHeader } from './modal-header.component';

import { OlFocusTrapService } from '../shared/services/focus-trap.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';

export type ModalSize = 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type ModalPlacement =
  | 'center'
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type OlModalBackdrop = 'static' | 'dynamic';
export type OlModalRole = 'dialog' | 'alertdialog';

@Component({
  selector: 'ol-modal',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlModal {
  private readonly focusTrap = inject(OlFocusTrapService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly overlayContainer = inject(OlOverlayContainer);

  /**
   * Hàm gỡ khỏi ngăn xếp Escape. `null` khi modal đang đóng.
   *
   * Modal KHÔNG gọi `overlayContainer.attach()` — nó nằm trong cây DOM của
   * chính nó chứ không treo ra `<body>`. Nhưng vẫn phải vào ngăn xếp Escape,
   * nếu không lớp nổi mở bên trong nó (datepicker, dropdown) sẽ kéo nó đóng
   * theo khi nhấn Escape.
   */
  private releaseEscape: (() => void) | null = null;

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  /**
   * Bậc thẻ tiêu đề (h1–h6). Mặc định 3 — giữ nguyên bậc đang chạy.
   *
   * Khoá cứng một bậc thì nơi gọi không sửa được: đặt component này sau
   * `<h2>` của trang là nhảy bậc, và nhiều instance trên một trang sinh ra
   * nhiều thẻ cùng bậc.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);
  readonly isOpen = model<boolean>(false);
  readonly title = input<string>('');
  readonly size = input<ModalSize>('base');
  readonly dismissible = input<boolean>(true);

  /**
   * Có `<ol-modal-header>` lồng bên trong không.
   *
   * Dùng để KHÔNG dựng phần đầu mặc định khi người dùng đã tự lắp header
   * riêng. Trước đây phải tắt tay bằng `title=""` kèm `[dismissible]="false"`
   * — quên một trong hai là lồng HAI khung header chồng nhau, mà build vẫn
   * xanh nên chỉ nhìn mới thấy.
   *
   * `descendants: false` để chỉ bắt header là CON TRỰC TIẾP. Một `ol-modal`
   * lồng trong nội dung của modal này thì header của nó không tính.
   */
  private readonly projectedHeader = contentChild(OlModalHeader, { descendants: false });

  /**
   * Có dựng phần đầu mặc định không.
   *
   * Người dùng lắp `ol-modal-header` riêng thì thôi — nếu không sẽ có hai
   * khung `p-3` chồng nhau, nút đóng hiện hai lần.
   */
  protected readonly showDefaultHeader = computed(
    () => !this.projectedHeader() && (this.title() !== '' || this.dismissible()),
  );
  readonly backdrop = input<OlModalBackdrop>('dynamic');
  readonly placement = input<ModalPlacement>('center');

  /**
   * Vai trò ARIA. `alertdialog` dành cho hộp thoại BẮT BUỘC trả lời — bộ đọc
   * màn hình đọc luôn phần mô tả và không cho lướt qua như `dialog` thường.
   * `ol-alert-dialog` đặt giá trị này; nơi khác cứ để mặc định.
   */
  readonly role = input<OlModalRole>('dialog');

  readonly opened = output<void>();
  readonly closed = output<void>();

  constructor() {
    // Giữ focus trong modal khi mở, trả focus về nơi cũ khi đóng.
    // Trước đây modal có role="dialog" aria-modal="true" nhưng Tab vẫn thoát
    // ra ngoài — lỗi a11y, trong khi OlFocusTrapService đã có sẵn mà không ai dùng.
    effect(() => {
      const el = this.panel()?.nativeElement;
      if (this.isOpen() && el) {
        this.focusTrap.trap(el);
        // Vào ngăn xếp Escape. `dismissible=false` thì KHÔNG đăng ký: modal đó
        // cố ý không cho đóng bằng phím, đăng ký rồi nuốt phím sẽ chặn luôn
        // lớp dưới mà chẳng đóng gì.
        if (this.dismissible()) {
          this.releaseEscape ??= this.overlayContainer.register(() => this.hide());
        }
      } else {
        this.focusTrap.release();
        this.releaseEscape?.();
        this.releaseEscape = null;
      }
    });

    this.destroyRef.onDestroy(() => {
      this.focusTrap.release();
      this.releaseEscape?.();
    });
  }

  readonly placementClasses = computed(() => {
    switch (this.placement()) {
      case 'top-left':
        return 'items-start justify-start p-4';
      case 'top-center':
        return 'items-start justify-center p-4';
      case 'top-right':
        return 'items-start justify-end p-4';
      case 'bottom-left':
        return 'items-end justify-start p-4';
      case 'bottom-center':
        return 'items-end justify-center p-4';
      case 'bottom-right':
        return 'items-end justify-end p-4';
      case 'center':
      default:
        return 'items-center justify-center p-4';
    }
  });

  readonly sizeClasses = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'max-w-md';
      case 'lg':
        return 'max-w-4xl';
      case 'xl':
        return 'max-w-6xl';
      case '2xl':
        return 'max-w-7xl';
      case 'base':
      default:
        return 'max-w-2xl';
    }
  });

  onBackdropClick(event: MouseEvent): void {
    if (
      event.target === event.currentTarget &&
      this.backdrop() === 'dynamic' &&
      this.dismissible()
    ) {
      this.hide();
    }
  }

  show(): void {
    if (!this.isOpen()) {
      this.isOpen.set(true);
      this.opened.emit();
    }
  }

  hide(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.closed.emit();
    }
  }

  toggle(): void {
    if (this.isOpen()) {
      this.hide();
    } else {
      this.show();
    }
  }

  isVisible(): boolean {
    return this.isOpen();
  }
}
