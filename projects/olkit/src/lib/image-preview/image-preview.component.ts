import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlFocusTrapService } from '../shared/services/focus-trap.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';
import { IDENTITY, MAX_ZOOM, MIN_ZOOM, ZOOM_STEP, ZoomState, panBy, zoomAt } from './image-zoom';

/** Di chuyển quá chừng này px thì là KÉO, không phải bấm. */
const DRAG_THRESHOLD = 5;

/** Một ảnh trong trình xem. */
export interface OlPreviewImage {
  src: string;
  /** Chữ thay thế — cũng hiện làm chú thích dưới ảnh. */
  alt?: string;
}

/**
 * Xem ảnh phóng to trên lớp phủ toàn màn (lightbox) — một ảnh hoặc lướt qua
 * nhiều ảnh.
 *
 * - Nhiều ảnh: nút ‹ › hai bên, số thứ tự "2 / 5", phím ← → chuyển ảnh, vòng quanh.
 * - Phóng to/thu nhỏ (1×–4×): bấm ảnh để phóng 2× đúng chỗ bấm, bấm lại để về;
 *   nút − / + trên thanh, phím + − 0; cuộn chuột / chụm trackpad quanh con
 *   trỏ; chụm hai ngón trên điện thoại. Đang phóng thì kéo để xem chỗ khác.
 * - Escape, nút ✕ hoặc bấm ra nền tối để đóng. Tiêu điểm bị giữ trong lớp phủ
 *   và trả về chỗ cũ khi đóng; nền trang khoá cuộn (`OlFocusTrapService`).
 * - Escape đi qua ngăn xếp `OlOverlayContainer`: mở trình xem trong modal rồi
 *   nhấn Escape chỉ đóng trình xem, modal còn nguyên.
 *
 * Dùng riêng được (`[(open)]` + `[images]` + `[(index)]`); `ol-file-upload`
 * chế độ `image`/`images` dùng nó để xem ảnh vừa chọn.
 */
@Component({
  selector: 'ol-image-preview',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './image-preview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      'lucide:close': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
      'lucide:zoom-in': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" d="m21 21l-4.35-4.35M11 8v6m3 0h-6"/></svg>',
      'lucide:zoom-out': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" d="m21 21l-4.35-4.35M8 11h6"/></svg>',
    }),
  ],
})
export class OlImagePreview {
  readonly images = input<OlPreviewImage[]>([]);
  readonly open = model<boolean>(false);
  /** Ảnh đang xem, tính từ 0. */
  readonly index = model<number>(0);

  readonly closed = output<void>();

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly thumbStrip = viewChild<ElementRef<HTMLElement>>('thumbStrip');
  private readonly imageEl = viewChild<ElementRef<HTMLImageElement>>('mainImage');

  protected readonly zoom = signal<ZoomState>(IDENTITY);
  protected readonly dragging = signal(false);
  protected readonly zoomPercent = computed(() => Math.round(this.zoom().scale * 100));
  protected readonly canZoomIn = computed(() => this.zoom().scale < MAX_ZOOM);
  protected readonly canZoomOut = computed(() => this.zoom().scale > MIN_ZOOM);

  protected readonly imageStyle = computed(() => {
    const { scale, x, y } = this.zoom();
    return `transform: translate(${x}px, ${y}px) scale(${scale})`;
  });

  protected readonly imageClasses = computed(() => {
    const base =
      'max-h-full max-w-full rounded-md object-contain shadow-xl select-none touch-none origin-center will-change-transform focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-subtle';
    // Đang kéo/chụm thì bỏ transition — ảnh phải bám ngón tay, không trễ.
    const motion = this.dragging() ? '' : 'transition-transform duration-200 ease-out';
    const cursor =
      this.zoom().scale > 1
        ? this.dragging()
          ? 'cursor-grabbing'
          : 'cursor-grab'
        : 'cursor-zoom-in';
    return `${base} ${motion} ${cursor}`;
  });

  /** Ngón tay / chuột đang ấn trên ảnh, theo pointerId. */
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinchStart: { distance: number; scale: number } | null = null;
  private moved = 0;
  /** Vừa kéo xong: cú `click` theo sau không được tính là bấm (phóng / đóng). */
  private suppressClick = false;
  private readonly focusTrap: OlFocusTrapService;
  private readonly overlayContainer: OlOverlayContainer;
  private releaseEscape: (() => void) | null = null;

  protected readonly count = computed(() => this.images().length);
  /** Kẹp chỉ số: danh sách ảnh có thể ngắn lại (vừa xoá ảnh) trong lúc đang mở. */
  protected readonly current = computed(() => {
    const n = this.count();
    return n ? Math.min(Math.max(this.index(), 0), n - 1) : 0;
  });
  protected readonly image = computed(() => this.images()[this.current()]);

  constructor() {


    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build


    this.focusTrap = inject(OlFocusTrapService);


    this.overlayContainer = inject(OlOverlayContainer);
    effect(() => {
      const el = this.panel()?.nativeElement;
      if (this.open() && el && this.count()) {
        if (!this.releaseEscape) {
          this.focusTrap.trap(el);
          this.releaseEscape = this.overlayContainer.register(() => this.close());
        }
      } else {
        this.releaseTraps();
      }
    });
    // Ảnh đang xem luôn nằm trong tầm nhìn của dải ảnh nhỏ (điện thoại chỉ
    // thấy 4–5 ô; lướt → tới ảnh thứ 8 thì ô của nó phải trượt vào).
    effect(() => {
      const strip = this.thumbStrip()?.nativeElement;
      const thumb = strip?.children[this.current()] as HTMLElement | undefined;
      thumb?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
    // Đổi ảnh hoặc mở lại: về cỡ gốc — không mang mức phóng của ảnh trước.
    effect(() => {
      this.current();
      this.open();
      untracked(() => this.resetZoom());
    });
    inject(DestroyRef).onDestroy(() => this.releaseTraps());
  }

  /** Ô ảnh nhỏ: ảnh đang xem rõ + viền trắng; ảnh khác mờ, rê chuột thì rõ. */
  protected thumbClasses(i: number): string {
    const base =
      'size-14 shrink-0 overflow-hidden rounded-md transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-subtle sm:size-16';
    return i === this.current()
      ? `${base} ring-2 ring-fg-white opacity-100`
      : `${base} opacity-50 hover:opacity-100`;
  }

  close(): void {
    if (!this.open()) return;
    this.pointers.clear();
    this.open.set(false);
    this.closed.emit();
  }

  next(): void {
    this.go(1);
  }

  prev(): void {
    this.go(-1);
  }

  private go(step: number): void {
    const n = this.count();
    if (n < 2) return;
    this.index.set((((this.current() + step) % n) + n) % n);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') this.next();
    else if (event.key === 'ArrowLeft') this.prev();
    else if (event.key === '+' || event.key === '=') this.zoomIn();
    else if (event.key === '-') this.zoomOut();
    else if (event.key === '0') this.resetZoom();
    else return;
    event.preventDefault();
  }

  /** Bấm đúng nền tối (không phải ảnh hay nút) thì đóng. */
  protected onBackdropClick(event: MouseEvent): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    if (event.target === event.currentTarget) this.close();
  }

  // ── Phóng / kéo ────────────────────────────────────────────────────

  zoomIn(): void {
    this.zoomAround(this.zoom().scale * ZOOM_STEP, 0, 0);
  }

  zoomOut(): void {
    this.zoomAround(this.zoom().scale / ZOOM_STEP, 0, 0);
  }

  /** Bàn phím trên ảnh (Enter / Space): phóng 2× quanh tâm, hoặc về cỡ gốc. */
  toggleZoom(): void {
    if (this.zoom().scale > 1) this.resetZoom();
    else this.zoomAround(2, 0, 0);
  }

  resetZoom(): void {
    this.zoom.set(IDENTITY);
  }

  /** Kích thước ảnh khi CHƯA phóng (offsetWidth không tính transform). */
  private imageSize(): { width: number; height: number } {
    const img = this.imageEl()?.nativeElement;
    return { width: img?.offsetWidth ?? 0, height: img?.offsetHeight ?? 0 };
  }

  /**
   * Điểm màn hình → toạ độ tính từ TÂM ảnh lúc chưa phóng. Hộp đã biến đổi có
   * tâm = tâm gốc + (x, y) — phóng quanh tâm không dời tâm.
   */
  private toCenter(clientX: number, clientY: number): { qx: number; qy: number } {
    const rect = this.imageEl()!.nativeElement.getBoundingClientRect();
    const { x, y } = this.zoom();
    return {
      qx: clientX - (rect.left + rect.width / 2) + x,
      qy: clientY - (rect.top + rect.height / 2) + y,
    };
  }

  private zoomAround(scale: number, qx: number, qy: number): void {
    const { width, height } = this.imageSize();
    this.zoom.set(zoomAt(this.zoom(), scale, qx, qy, width, height));
  }

  /** Bấm ảnh: đang ở cỡ gốc thì phóng 2× đúng chỗ bấm, đang phóng thì về. */
  protected onImageClick(event: MouseEvent): void {
    event.stopPropagation();
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    if (this.zoom().scale > 1) return this.resetZoom();
    const { qx, qy } = this.toCenter(event.clientX, event.clientY);
    this.zoomAround(2, qx, qy);
  }

  /** Cuộn chuột / chụm trackpad (trình duyệt gửi wheel + ctrlKey): phóng quanh con trỏ. */
  protected onWheel(event: WheelEvent): void {
    event.preventDefault();
    const { qx, qy } = this.toCenter(event.clientX, event.clientY);
    this.zoomAround(this.zoom().scale * Math.exp(-event.deltaY * 0.002), qx, qy);
  }

  protected onPointerDown(event: PointerEvent): void {
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.moved = 0;
    // Kéo bằng cảm ứng thì trình duyệt KHÔNG bắn click sau đó — cờ từ lần kéo
    // trước sẽ treo và nuốt mất lần chạm kế tiếp (đo iPhone 2026-09-28).
    this.suppressClick = false;
    if (this.pointers.size === 2) {
      this.pinchStart = { distance: this.pinchDistance(), scale: this.zoom().scale };
    }
    this.dragging.set(this.pointers.size === 2 || this.zoom().scale > 1);
  }

  protected onPointerMove(event: PointerEvent): void {
    const last = this.pointers.get(event.pointerId);
    if (!last) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.moved += Math.abs(dx) + Math.abs(dy);

    if (this.pointers.size === 2 && this.pinchStart) {
      const [a, b] = [...this.pointers.values()];
      const { qx, qy } = this.toCenter((a.x + b.x) / 2, (a.y + b.y) / 2);
      const ratio = this.pinchDistance() / (this.pinchStart.distance || 1);
      this.zoomAround(this.pinchStart.scale * ratio, qx, qy);
    } else if (this.pointers.size === 1 && this.zoom().scale > 1) {
      const { width, height } = this.imageSize();
      this.zoom.set(panBy(this.zoom(), dx, dy, width, height));
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    this.pointers.delete(event.pointerId);
    if (this.pointers.size < 2) this.pinchStart = null;
    if (this.pointers.size === 0) {
      this.dragging.set(false);
      if (this.moved > DRAG_THRESHOLD) this.suppressClick = true;
    }
  }

  private pinchDistance(): number {
    const [a, b] = [...this.pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private releaseTraps(): void {
    if (!this.releaseEscape) return;
    this.focusTrap.release();
    this.releaseEscape();
    this.releaseEscape = null;
  }
}
