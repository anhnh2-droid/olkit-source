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
 * Hai khung chia nhau một vùng, kéo vạch giữa để đổi tỉ lệ.
 *
 * Chưa có node Figma — dựng theo design system: vạch kéo dùng `bg-default`,
 * sáng lên `bg-brand` khi rê chuột hoặc đang kéo.
 *
 * ## Vì sao tỉ lệ phần trăm chứ không pixel
 *
 * Người dùng đổi cỡ cửa sổ thì hai khung phải giãn theo. Lưu pixel thì khung
 * trái giữ nguyên còn khung phải nuốt toàn bộ phần thêm — tỉ lệ người dùng
 * chọn biến mất.
 *
 * ## Bắt chuột trên `document`, không trên vạch
 *
 * Kéo nhanh thì con trỏ rời khỏi vạch trước khi trình duyệt kịp gửi sự kiện
 * tiếp theo; nghe trên chính vạch thì kéo đứt đoạn. Nghe trên `document` lúc
 * đang kéo và gỡ ngay khi thả.
 *
 * `setPointerCapture` giải quyết đúng việc này nhưng không có trong jsdom, nên
 * spec sẽ không chạy được nhánh kéo — dùng `document` thì cả hai môi trường
 * cùng một đường mã.
 *
 * ## Bàn phím
 *
 * Vạch là `role="separator"` có `tabindex`, mũi tên đổi 2% mỗi lần, Home/End
 * về hai biên. Không có phần này thì người dùng bàn phím không đổi được tỉ lệ
 * — và một khung chia đôi không kéo được thì chỉ là hai `<div>` cạnh nhau.
 *
 * ## Lưu ý khi viết test
 *
 * jsdom không tính bố cục: `getBoundingClientRect()` trả 0 cho mọi thứ, nên
 * phép quy đổi toạ độ chuột sang phần trăm luôn ra `NaN` hoặc 0. Spec khoá
 * phần bàn phím và ràng buộc min/max (tính thuần số); việc kéo chuột nghiệm
 * thu trên trình duyệt.
 */
@Component({
  selector: 'ol-resizable',
  standalone: true,
  templateUrl: './resizable.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlResizable {
  private readonly elementRef: ElementRef;
  private readonly destroyRef: DestroyRef;

  readonly direction = input<OlResizableDirection>('horizontal');

  /** Tỉ lệ khung ĐẦU, tính bằng phần trăm. Hai chiều để nơi dùng lưu lại được. */
  readonly ratio = model<number>(50);

  /** Chặn dưới và chặn trên, phần trăm. Khung nào cũng không nhỏ hơn `minRatio`. */
  readonly minRatio = input<number>(15);
  readonly maxRatio = input<number>(85);

  /** Bước đổi mỗi lần nhấn mũi tên, phần trăm. */
  readonly keyboardStep = input<number>(2);

  readonly disabled = input<boolean>(false);

  readonly ariaLabel = input<string>('Kéo để đổi tỉ lệ hai khung');

  /**
   * Bắn khi thả chuột hoặc nhấn phím — KHÔNG bắn liên tục lúc đang kéo.
   *
   * Tên là `resizeEnd` chứ không `ratioChange`: `model()` đã tự sinh
   * `ratioChange` cho binding hai chiều, khai thêm output trùng tên là lỗi
   * biên dịch NG1054. Hai thứ cũng khác nghĩa — `ratioChange` bắn mỗi lần giá
   * trị đổi (kể cả từng nhịp kéo), còn `resizeEnd` chỉ bắn khi người dùng đã
   * thả tay, đúng lúc nên lưu tỉ lệ xuống máy chủ.
   */
  readonly resizeEnd = output<number>();

  private readonly dragging = signal<boolean>(false);
  private releaseDrag: (() => void) | null = null;

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.elementRef = inject(ElementRef);


    this.destroyRef = inject(DestroyRef);
    this.destroyRef.onDestroy(() => this.stopDrag());
  }

  /** Ép tỉ lệ vào khoảng cho phép. Tách ra để spec khoá được mà không cần DOM. */
  clamp(value: number): number {
    return Math.min(this.maxRatio(), Math.max(this.minRatio(), Math.round(value)));
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragging.set(true);

    const move = (e: PointerEvent) => this.applyFromPointer(e);
    const up = () => {
      this.stopDrag();
      this.resizeEnd.emit(this.ratio());
    };

    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    this.releaseDrag = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
    };
  }

  private stopDrag(): void {
    this.dragging.set(false);
    this.releaseDrag?.();
    this.releaseDrag = null;
  }

  private applyFromPointer(event: PointerEvent): void {
    const box = (this.elementRef.nativeElement as HTMLElement).getBoundingClientRect();
    const horizontal = this.direction() === 'horizontal';
    const size = horizontal ? box.width : box.height;
    if (!size) return;

    const offset = horizontal ? event.clientX - box.left : event.clientY - box.top;
    this.ratio.set(this.clamp((offset / size) * 100));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const horizontal = this.direction() === 'horizontal';
    const step = this.keyboardStep();

    // Mũi tên theo ĐÚNG chiều chia: khung ngang thì trái/phải, khung dọc thì
    // lên/xuống. Nhận cả bốn phím là mời người dùng bấm nhầm chiều rồi tưởng
    // vạch hỏng.
    const map: Record<string, number> = horizontal
      ? { ArrowLeft: -step, ArrowRight: step }
      : { ArrowUp: -step, ArrowDown: step };

    let next: number | null = null;
    if (event.key in map) next = this.ratio() + map[event.key];
    else if (event.key === 'Home') next = this.minRatio();
    else if (event.key === 'End') next = this.maxRatio();

    if (next === null) return;
    event.preventDefault();
    this.ratio.set(this.clamp(next));
    this.resizeEnd.emit(this.ratio());
  }

  protected readonly rootClasses = computed(() =>
    this.direction() === 'horizontal' ? 'flex h-full w-full' : 'flex h-full w-full flex-col',
  );

  /** Kích thước khung đầu — `flex-basis` phần trăm, khung sau lấp phần còn lại. */
  protected readonly firstStyle = computed(() => `${this.ratio()}%`);

  /**
   * Vạch chia.
   *
   * ## Vùng bấm rộng hơn vạch nhìn thấy
   *
   * Vạch chỉ dày 6px thì đúng thẩm mỹ nhưng vùng bấm 6px vi phạm WCAG 2.5.8
   * (ngưỡng 24px) — đo trên trình duyệt ra `6×188px`. Nên vạch nhận
   * `w-6`/`h-6` để vùng bấm đủ 24px, còn phần MÀU nằm ở `::before` chỉ
   * 6px ở giữa. Người dùng thấy vạch mảnh, tay và con trỏ thì có 24px để bắt.
   *
   * `::before` khai trong `handleBarClasses()` và đặt qua một `<span>` con chứ
   * không dùng biến thể `before:` của Tailwind: `before:` cần nhiều class cho
   * cùng một hình và khó đọc hơn một phần tử thật.
   */
  protected readonly handleClasses = computed(() => {
    const horizontal = this.direction() === 'horizontal';
    // 24px theo WCAG 2.5.8; phần màu mảnh hơn nằm trong con.
    const axis = horizontal ? 'w-6 cursor-col-resize' : 'h-6 cursor-row-resize';

    return [
      'group flex shrink-0 items-center justify-center',
      axis,
      this.disabled() ? 'cursor-not-allowed' : '',
      'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring',
    ]
      .filter(Boolean)
      .join(' ');
  });

  /** Phần MÀU của vạch — mảnh 6px, nằm giữa vùng bấm 24px. */
  protected readonly handleBarClasses = computed(() => {
    const horizontal = this.direction() === 'horizontal';
    const axis = horizontal ? 'h-full w-1.5' : 'h-1.5 w-full';
    const state = this.disabled()
      ? 'bg-default'
      : this.dragging()
        ? 'bg-brand'
        : 'bg-default group-hover:bg-brand';

    return ['rounded-full transition-colors', axis, state].join(' ');
  });

  protected readonly ariaOrientation = computed(() =>
    this.direction() === 'horizontal' ? 'vertical' : 'horizontal',
  );
}
