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
  viewChild,
} from '@angular/core';
import { OlIcon } from '../icon/icon.component';
import { OlFocusTrapService } from '../shared/services/focus-trap.service';
import { OlOverlayContainer } from '../shared/services/overlay-container.service';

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
})
export class OlImagePreview {
  readonly images = input<OlPreviewImage[]>([]);
  readonly open = model<boolean>(false);
  /** Ảnh đang xem, tính từ 0. */
  readonly index = model<number>(0);

  readonly closed = output<void>();

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly thumbStrip = viewChild<ElementRef<HTMLElement>>('thumbStrip');
  private readonly focusTrap = inject(OlFocusTrapService);
  private readonly overlayContainer = inject(OlOverlayContainer);
  private releaseEscape: (() => void) | null = null;

  protected readonly count = computed(() => this.images().length);
  /** Kẹp chỉ số: danh sách ảnh có thể ngắn lại (vừa xoá ảnh) trong lúc đang mở. */
  protected readonly current = computed(() => {
    const n = this.count();
    return n ? Math.min(Math.max(this.index(), 0), n - 1) : 0;
  });
  protected readonly image = computed(() => this.images()[this.current()]);

  constructor() {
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
    else return;
    event.preventDefault();
  }

  /** Bấm đúng nền tối (không phải ảnh hay nút) thì đóng. */
  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }

  private releaseTraps(): void {
    if (!this.releaseEscape) return;
    this.focusTrap.release();
    this.releaseEscape();
    this.releaseEscape = null;
  }
}
