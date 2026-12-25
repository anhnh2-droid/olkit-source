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
  untracked,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
/**
 * Chỉ dùng làm KHOÁ cho `contentChild`, không đưa vào `imports` của component.
 * `modal-header` không import ngược lại `modal` nên không có vòng lặp.
 */
import { OlModalHeader } from './modal-header.component';

import { type IconShapeColor } from '@edmicro/olkit-icons';
import {
  OlCloseGuard,
  OlFocusTrapService,
  OlOverlayContainer,
  type OlBeforeClose,
  type OlHeaderSize,
} from '@edmicro/olkit/core';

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
  styles: [
    `
      @import './styles/modal-animations.css';
    `,
  ],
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

  private readonly closeGuard = new OlCloseGuard();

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
  /** Tên cho bộ đọc màn hình khi tiêu đề do nơi dùng tự vẽ trong thân; trống thì lấy `title`. */
  readonly ariaLabel = input<string>('');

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

  /** Màu khung icon ở phần đầu mặc định — xem `iconColor` của `ol-modal-header`. */
  readonly iconColor = input<IconShapeColor>('white');

  /** Dòng mô tả dưới tiêu đề ở phần đầu mặc định. Xem chú thích ở `icon`. */
  readonly description = input<string>('');

  /**
   * Cỡ phần đầu mặc định, chuyển thẳng xuống `size` của `ol-modal-header`.
   * Tên `headerSize` vì `size` đã là bề rộng hộp thoại. Lắp `ol-modal-header`
   * riêng thì input này không tác dụng — đặt `size` trên header đó.
   */
  readonly headerSize = input<OlHeaderSize>('base');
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
    () =>
      !this.headless() && !this.projectedHeader() && (this.title() !== '' || this.closeVisible()),
  );
  readonly backdrop = input<OlModalBackdrop>('dynamic');
  readonly placement = input<ModalPlacement>('center');

  /**
   * Màn hẹp hơn 640px: hộp thành tấm trượt từ đáy, rộng hết màn — nút nằm gần
   * ngón cái. Từ 640px trở lên không đổi gì. Mặc định tắt để giữ hành vi cũ.
   */
  readonly mobileSheet = input<boolean>(false);

  /**
   * Vai trò ARIA. `alertdialog` dành cho hộp thoại BẮT BUỘC trả lời — bộ đọc
   * màn hình đọc luôn phần mô tả và không cho lướt qua như `dialog` thường.
   * `ol-alert-dialog` đặt giá trị này; nơi khác cứ để mặc định.
   */
  readonly role = input<OlModalRole>('dialog');

  /**
   * Hỏi trước khi người dùng đóng bằng Esc, bấm nền, bấm ra ngoài hoặc ✕. Trả
   * `false` (hoặc Promise ra `false`) thì ở lại. Đóng bằng mã (`hide()`,
   * `[(isOpen)]`) không hỏi. Dùng cho biểu mẫu đang nhập dở.
   */
  readonly beforeClose = input<OlBeforeClose | null>(null);

  /**
   * Chỉ còn khung: không phần đầu, không chân, thân không đệm và không tự cuộn.
   * Dùng khi nội dung tự vẽ hết (vd dải tab). Phải đặt `ariaLabel` và tự có nút đóng.
   */
  readonly headless = input<boolean>(false);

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
          this.releaseEscape ??= this.overlayContainer.register(() => this.requestClose());
        }
      } else {
        // Đóng lớp nổi lồng bên trong TRƯỚC — xem `closeNestedOverlays()`.
        // Đứng trước `focusTrap.release()` để lệnh trả tiêu điểm về nút mở
        // modal chạy SAU CÙNG, không bị lớp con vừa đóng giành tiêu điểm.
        this.closeNestedOverlays();
        this.focusTrap.release();
        this.releaseEscape?.();
        this.releaseEscape = null;
      }
    });

    this.destroyRef.onDestroy(() => {
      // Modal bị huỷ khi đang mở: effect đã dừng nên nhánh `else` ở trên không
      // chạy. Nội dung chiếu vào có thể SỐNG LÂU HƠN modal (ví dụ một wrapper
      // chiếu lại `ng-content` vào `ol-modal` nằm trong `@if` của nó) — khi đó
      // lịch của bộ chọn ngày bên trong vẫn treo ở `.ol-overlay-container`.
      // Đã đóng bình thường thì `releaseEscape` là `null`, đây là no-op.
      this.closeNestedOverlays();
      this.focusTrap.release();
      this.releaseEscape?.();
      this.releaseEscape = null;
    });
  }

  /**
   * Đóng mọi lớp nổi mở SAU modal — xem `OlOverlayContainer.closeAbove`.
   *
   * ## Vì sao cần
   *
   * Nội dung chiếu vào (`ng-content`) thuộc view của COMPONENT CHA, không
   * thuộc modal. `@if (isOpen())` của modal chỉ gỡ nó khỏi DOM chứ không huỷ
   * nó. `ol-date-range-picker` / `ol-datepicker` / `ol-select` /
   * `ol-timepicker` bên trong (mặc định `appendTo="body"`) đã treo panel ra
   * `body > .ol-overlay-container`, nên khi modal đóng bằng MÃ — `hide()`,
   * hoặc cha đặt `[(isOpen)]` về `false` sau khi lưu — modal biến mất nhưng
   * panel lịch vẫn ở lại, kèm lớp của nó trong ngăn xếp Escape. Gặp thật trên
   * Chrome. Escape, bấm nền, nút X thì không sao: ngăn xếp đóng lớp trên cùng
   * (bộ chọn ngày) trước rồi mới tới modal.
   *
   * Gọi ở nhánh `else` của effect nên phủ MỌI đường đóng: `hide()`,
   * `isOpen.set(false)`, `[(isOpen)]` từ cha. Đi từ Escape/nền/nút X thì modal
   * đã là lớp trên cùng nên đây là no-op; chưa từng mở (`releaseEscape` null)
   * cũng no-op. Phải gọi TRƯỚC khi gỡ `releaseEscape` — gỡ rồi thì
   * `closeAbove` không còn mốc để tìm.
   *
   * `untracked`: hàm này chạy TRONG effect, mà `close()` của lớp con đọc
   * signal của chính nó (`isOpen()` của bộ chọn ngày…). Không bọc thì effect
   * của modal bám theo các signal đó và chạy lại mỗi lần lớp con mở/đóng —
   * gọi thừa `focusTrap.release()`, làm lệch bộ đếm khoá cuộn.
   *
   * ## Hạn chế đã biết
   *
   * Modal `[dismissible]="false"` KHÔNG vào ngăn xếp (xem effect ở
   * constructor), nên không có mốc cho `closeAbove` — đóng bằng mã khi lịch
   * bên trong đang mở thì panel lịch vẫn bị bỏ rơi. Sửa ca này cần đổi ở
   * `OlOverlayContainer` (`@edmicro/olkit/core`), ngoài phạm vi module này.
   */
  private closeNestedOverlays(): void {
    untracked(() => this.overlayContainer.closeAbove(this.releaseEscape));
  }

  readonly placementClasses = computed(() =>
    this.mobileSheet()
      ? `${this.anchorClasses()} ol-modal-sheet max-sm:items-end max-sm:p-0`
      : this.anchorClasses(),
  );

  /**
   * Trần cao đặt ở KHUNG để đầu và chân đứng yên, chỉ thân cuộn. Trước đây cả
   * hộp cuộn theo nền: hộp dài thì nút Lưu nằm ngoài màn.
   */
  protected readonly frameClasses = computed(() =>
    this.mobileSheet()
      ? 'max-h-[calc(100dvh-2rem)] max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[env(safe-area-inset-bottom)]'
      : 'max-h-[calc(100dvh-2rem)]',
  );

  /**
   * Đệm của đầu/chân cộng với đệm của thân thành khoảng trống gấp đôi giữa tiêu
   * đề và nội dung. `--ol-modal-body-gap` chỉnh riêng phần thân; không đặt thì
   * như cũ. Hộp không có đầu thì mép trên giữ đủ đệm.
   */
  protected readonly bodyTopClass = computed(() =>
    this.projectedHeader() || this.showDefaultHeader()
      ? 'pt-[var(--ol-modal-body-gap,var(--ol-overlay-padding,0.75rem))]'
      : 'pt-[var(--ol-overlay-padding,0.75rem)]',
  );

  protected readonly bodyClasses = computed(() =>
    this.headless()
      ? 'flex flex-col overflow-hidden'
      : `overflow-y-auto p-3 px-[var(--ol-overlay-padding,0.75rem)] pb-[var(--ol-modal-body-gap,var(--ol-overlay-padding,0.75rem))] space-y-4 ${this.bodyTopClass()}`,
  );

  /** Tấm trượt trên điện thoại: các nút chia đều bề ngang, như chân của `ol-drawer`. */
  protected readonly footerClasses = computed(() =>
    this.mobileSheet()
      ? 'max-sm:[&>[footer]]:w-full max-sm:[&>[footer]>ol-button]:flex-1 max-sm:[&>[footer]>ol-button>button]:w-full'
      : '',
  );

  private readonly anchorClasses = computed(() => {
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
      this.requestClose();
    }
  }

  /** Đóng theo ý người dùng (Esc, nền, ✕): qua `beforeClose`. `hide()` thì đóng ngay. */
  requestClose(): void {
    this.closeGuard.request(this.beforeClose(), () => {
      if (!this.destroyRef.destroyed) this.hide();
    });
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
