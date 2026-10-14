import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { scrollLeftForThumb, thumbMetrics } from '../../../../../shared/utils/assessment-layout';

/**
 * Thanh cuộn ngang TỰ VẼ dưới dải cột kanban — luôn hiện (người dùng
 * 2026-10-14: "auto hiện scroll ngang").
 *
 * Không dựa vào thanh cuộn của trình duyệt: `isolation.css` của olkit đặt
 * `scrollbar-width: thin` cho mọi phần tử, nên Chrome bỏ qua
 * `::-webkit-scrollbar` và macOS ẩn thanh tới khi người dùng cuộn. Dải cột ẩn
 * thanh gốc (`scrollbar="hidden"`), thanh này đọc vị trí cuộn và phát `seek`.
 *
 * Kéo con trượt để cuộn; bấm vào rãnh thì con trượt nhảy tới chỗ bấm. Bàn
 * phím vẫn cuộn bằng chính dải cột, nên thanh này `aria-hidden`.
 */
@Component({
  selector: 'app-board-scrollbar',
  standalone: true,
  imports: [],
  templateUrl: './board-scrollbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardScrollbar {
  readonly scrollLeft = input.required<number>();
  readonly scrollWidth = input.required<number>();
  readonly clientWidth = input.required<number>();
  /** `scrollLeft` mới cho dải cột. */
  readonly seek = output<number>();

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  readonly metrics = computed(() =>
    thumbMetrics(this.scrollLeft(), this.scrollWidth(), this.clientWidth()),
  );
  /** Dải không tràn → không vẽ thanh. */
  readonly visible = computed(() => this.metrics().size < 100);

  private drag: { startX: number; startOffset: number } | null = null;

  /** Bấm vào rãnh (ngoài con trượt): đặt TÂM con trượt vào chỗ bấm. */
  onTrackDown(event: PointerEvent): void {
    if (event.target !== this.track().nativeElement) return;
    const rect = this.track().nativeElement.getBoundingClientRect();
    const { size } = this.metrics();
    const offset = ((event.clientX - rect.left) / rect.width) * 100 - size / 2;
    this.emit(offset);
  }

  onThumbDown(event: PointerEvent): void {
    event.preventDefault();
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    this.drag = { startX: event.clientX, startOffset: this.metrics().offset };
  }

  onThumbMove(event: PointerEvent): void {
    if (!this.drag) return;
    const width = this.track().nativeElement.getBoundingClientRect().width;
    if (!width) return;
    const delta = ((event.clientX - this.drag.startX) / width) * 100;
    this.emit(this.drag.startOffset + delta);
  }

  onThumbUp(): void {
    this.drag = null;
  }

  private emit(offset: number): void {
    const { size } = this.metrics();
    this.seek.emit(scrollLeftForThumb(offset, size, this.scrollWidth(), this.clientWidth()));
  }
}
