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
  imports: [CommonModule, OlModalHeader],
  templateUrl: './modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlModal {
  private readonly focusTrap: OlFocusTrapService;
  private readonly destroyRef: DestroyRef;
  private readonly overlayContainer: OlOverlayContainer;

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

  /**
   * Icon đứng trước tiêu đề ở phần đầu mặc định.
   *
   * Thêm 2026-09-24 cùng `description`. Trước đó `ol-modal` chỉ có `title`,
   * nên muốn có icon hay dòng mô tả là phải lắp `ol-modal-header` thủ công —
   * và lắp rồi thì `title` bị bỏ qua, phải khai lại qua `heading`. Đo trên
   * /modal: 13 chỗ dùng modal, chỗ nào cần icon đều lặp lại đúng khuôn đó.
   *
   * Vẫn dùng `ol-modal-header` được khi cần thứ phần đầu mặc định không có
   * (`supportingText`, `helperText`, nút tuỳ biến); lắp nó vào thì phần đầu
   * mặc định tự tắt, xem `showDefaultHeader`.
   */
  readonly icon = input<string>('');

  /** Dòng mô tả dưới tiêu đề ở phần đầu mặc định. Xem chú thích ở `icon`. */
  readonly description = input<string>('');
  readonly size = input<ModalSize>('base');
  /**
   * Cho phép đóng hộp thoại bằng Escape hoặc bấm ra nền mờ.
   *
   * Tắt khi người dùng BUỘC phải chọn một phương án — xác nhận xoá, đồng ý
   * điều khoản. Không còn ẩn nút X nữa: xem `showClose`.
   */
  readonly dismissible = input<boolean>(true);

  /**
   * Có vẽ nút X ở góc phải phần đầu không. Mặc định **theo `dismissible`**.
   *
   * TÁCH KHỎI `dismissible` (2026-09-24). Trước đây một input gánh BỐN việc —
   * hiện nút X, đóng bằng Escape, đóng khi bấm nền, và quyết định có dựng
   * phần đầu — nên `[dismissible]="false"` (chỉ định chặn bấm-ra-ngoài) kéo
   * theo MẤT nút X. Người dùng phải tự lắp `ol-modal-header` để lấy lại nút,
   * tức phải khai lại cả tiêu đề vốn đã truyền qua `title`.
   *
   * Nay ba trường hợp tách bạch:
   *
   *   `[dismissible]="false"`                     chặn Escape + nền mờ, VẪN có nút X
   *   `[dismissible]="false" [showClose]="false"` không lối thoát nào ngoài nút trong nội dung
   *   `[showClose]="false"`                       giấu nút X, vẫn đóng được bằng Escape/nền
   *
   * Mặc định `true` — nút X LUÔN hiện trừ khi tắt tường minh.
   *
   * ĐÂY LÀ THAY ĐỔI PHÁ VỠ so với bản trước: `[dismissible]="false"` vốn ẩn
   * nút X, nay vẫn giữ. Nơi nào thật sự muốn không có lối thoát nào phải thêm
   * `[showClose]="false"`. Đổi vì hành vi cũ là LỖI chứ không phải lựa chọn:
   * người dùng chặn bấm-ra-ngoài rồi mất nút đóng, phải tự lắp
   * `ol-modal-header` để lấy lại — tức khai lại tiêu đề đã truyền qua `title`.
   */
  readonly showClose = input<boolean>(true);

  /** Nút X có hiện không. Tách hẳn khỏi `dismissible` từ 2026-09-24. */
  protected readonly closeVisible = computed(() => this.showClose());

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
    () => !this.projectedHeader() && (this.title() !== '' || this.closeVisible()),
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


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.focusTrap = inject(OlFocusTrapService);


    this.destroyRef = inject(DestroyRef);


    this.overlayContainer = inject(OlOverlayContainer);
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
