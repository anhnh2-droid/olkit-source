import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';

export type OlResizableDirection = 'horizontal' | 'vertical';

/**
 * Hai khung cạnh nhau, kéo thanh giữa để đổi tỉ lệ.
 *
 * Chưa có node Figma — thanh kéo dùng `bg-default`, khi rê chuột và khi đang
 * kéo chuyển sang `bg-brand` để thấy rõ mình đang cầm cái gì.
 *
 * ## Tỉ lệ theo PHẦN TRĂM, không theo pixel
 *
 * `size` là phần trăm khung đầu. Lưu pixel thì đổi cửa sổ là tỉ lệ vỡ — khung
 * trái giữ 400px trong khi cả khối co còn 500px. Phần trăm thì tự co giãn.
 *
 * ## Nghe chuột trên `document`, không trên thanh kéo
 *
 * Kéo nhanh thì con trỏ rời khỏi thanh trước khi trình duyệt kịp báo — nghe
 * trên chính thanh thì thao tác đứt giữa chừng. Nghe trên `document` thì giữ
 * được tới lúc thả, kể cả khi con trỏ đi ra ngoài cửa sổ.
 *
 * ## Bàn phím là bắt buộc, không phải tuỳ chọn
 *
 * Thanh kéo có `role="separator"`, `tabindex="0"` và mũi tên trái/phải (hoặc
 * lên/xuống). Chỉ kéo được bằng chuột thì người dùng bàn phím không đổi được
 * tỉ lệ — và đây là thao tác không có đường thay thế nào khác.
 *
 * ## Lưu ý khi viết test
 *
 * jsdom không có bố cục: `getBoundingClientRect()` trả 0 cho mọi thứ, nên phép
 * tính tỉ lệ từ toạ độ chuột luôn ra `NaN` hoặc 0. Spec khoá phần bàn phím
 * (không cần đo hình học) và phần dựng; việc kéo chuột nghiệm thu trên trình
 * duyệt. Đừng giả lập `getBoundingClientRect` rồi tưởng đã kiểm hành vi thật.
 */
@Component({
  selector: 'ol-resizable',
  standalone: true,
  templateUrl: './resizable.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlResizable {
  private readonly elementRef = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly direction = input<OlResizableDirection>('horizontal');

  /** Phần trăm khung ĐẦU, 0-100. Hai chiều: kéo xong tự cập nhật. */
  readonly size = model<number>(50);

  /** Chặn dưới và chặn trên, tính theo phần trăm. */
  readonly minSize = input<number>(10);
  readonly maxSize = input<number>(90);

  /** Bước nhảy mỗi lần nhấn mũi tên, theo phần trăm. */
  readonly keyboardStep = input<number>(5);

  readonly ariaLabel = input<string>('Kéo để đổi tỉ lệ hai khung');

  readonly disabled = input<boolean>(false);

  /** Bắn khi THẢ chuột, không bắn liên tục trong lúc kéo. */
  readonly sizeChangeEnd = output<number>();

  private readonly dragging = signal<boolean>(false);
  readonly isDragging = this.dragging.asReadonly();

  private cleanup: (() => void) | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.stopDrag());
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragging.set(true);

    const move = (e: PointerEvent) => this.applyFromPointer(e);
    const up = () => {
      this.stopDrag();
      this.sizeChangeEnd.emit(this.size());
    };

    // Nghe trên `document`: kéo nhanh thì con trỏ rời khỏi thanh trước khi
    // trình duyệt kịp báo, và thao tác đứt giữa chừng.
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up, { once: true });
    this.cleanup = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
    };
  }

  private stopDrag(): void {
    this.dragging.set(false);
    this.cleanup?.();
    this.cleanup = null;
  }

  private applyFromPointer(event: PointerEvent): void {
    const host = this.elementRef.nativeElement as HTMLElement;
    const box = host.getBoundingClientRect();
    const isHorizontal = this.direction() === 'horizontal';

    const total = isHorizontal ? box.width : box.height;
    if (!total) return;

    const offset = isHorizontal ? event.clientX - box.left : event.clientY - box.top;
    this.setSize((offset / total) * 100);
  }

  /**
   * Mũi tên đổi tỉ lệ; Home/End nhảy về hai chặn.
   *
   * Dùng `(keydown)` trần rồi tự lọc phím, KHÔNG `(keydown.arrowLeft)`: một
   * thẻ có nhiều listener khác kiểu sự kiện thì Angular suy `$event` theo cái
   * đầu, và TS báo lỗi kiểu ở dòng sau.
   */
  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const isHorizontal = this.direction() === 'horizontal';
    const step = this.keyboardStep();

    const back = isHorizontal ? 'ArrowLeft' : 'ArrowUp';
    const forward = isHorizontal ? 'ArrowRight' : 'ArrowDown';

    let next: number | null = null;
    if (event.key === back) next = this.size() - step;
    else if (event.key === forward) next = this.size() + step;
    else if (event.key === 'Home') next = this.minSize();
    else if (event.key === 'End') next = this.maxSize();
    if (next === null) return;

    event.preventDefault();
    this.setSize(next);
    this.sizeChangeEnd.emit(this.size());
  }

  /** Kẹp vào khoảng cho phép rồi ghi. Làm tròn để tránh số lẻ dài. */
  private setSize(value: number): void {
    const clamped = Math.min(this.maxSize(), Math.max(this.minSize(), value));
    this.size.set(Math.round(clamped * 10) / 10);
  }

  protected readonly rootClasses = computed(() =>
    this.direction() === 'horizontal' ? 'flex h-full w-full' : 'flex h-full w-full flex-col',
  );

  /**
   * Kích thước khung đầu.
   *
   * Dùng `flex-basis` + `flex-grow: 0` chứ không `width`: khung thứ hai lấy
   * `flex: 1` nên tự chiếm phần còn lại, không phải tính `100% - x`.
   */
  protected readonly firstStyle = computed(() => `${this.size()}%`);

  protected readonly handleClasses = computed(() => {
    const isHorizontal = this.direction() === 'horizontal';
    const axis = isHorizontal ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize';
    const color = this.dragging() ? 'bg-brand' : 'bg-default hover:bg-brand';
    const off = this.disabled() ? 'cursor-default opacity-50 hover:bg-default' : '';

    return `shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-focus-ring ${axis} ${color} ${off}`;
  });

  protected readonly ariaOrientation = computed(() =>
    this.direction() === 'horizontal' ? 'vertical' : 'horizontal',
  );
}
