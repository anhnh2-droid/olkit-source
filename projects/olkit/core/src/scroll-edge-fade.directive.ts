import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/** Bề rộng dải mờ (px). */
const FADE = 40;

/**
 * Làm mờ mép còn cuộn ngang được của khối `overflow-x-auto`, để biết còn mục ngoài khung.
 * Cuộn tới đầu nào thì mép đó hết mờ; không tràn thì không đụng gì.
 */
@Directive({
  selector: '[olEdgeFade]',
  standalone: true,
  // Dải mờ đã báo còn cuộn được, thanh cuộn chỉ làm khối cao thêm.
  host: { style: 'scrollbar-width: none' },
})
export class OlEdgeFade {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const update = () => this.update();
      this.element.addEventListener('scroll', update, { passive: true });
      destroyRef.onDestroy(() => this.element.removeEventListener('scroll', update));
      update();

      const { ResizeObserver, MutationObserver } = globalThis;
      if (!ResizeObserver || !MutationObserver) return;
      const sizes = new ResizeObserver(update);
      // Thêm, bớt mục đổi bề rộng cuộn mà không đổi bề rộng khung.
      const watch = () => {
        sizes.disconnect();
        sizes.observe(this.element);
        for (const child of Array.from(this.element.children)) sizes.observe(child);
      };
      const items = new MutationObserver(watch);
      items.observe(this.element, { childList: true });
      watch();
      destroyRef.onDestroy(() => {
        sizes.disconnect();
        items.disconnect();
      });
    });
  }

  private update(): void {
    const { scrollLeft, scrollWidth, clientWidth, style } = this.element;
    const range = scrollWidth - clientWidth;
    // RTL: `scrollLeft` chạy từ 0 xuống âm, 0 là mép phải.
    const rtl = range > 1 && getComputedStyle(this.element).direction === 'rtl';
    const left = rtl ? range + scrollLeft : scrollLeft;
    const start = range > 1 ? Math.min(FADE, Math.max(0, left)) : 0;
    const end = range > 1 ? Math.min(FADE, Math.max(0, range - left)) : 0;
    const mask =
      start < 1 && end < 1
        ? ''
        : `linear-gradient(to right, transparent, black ${start}px, black calc(100% - ${end}px), transparent)`;
    if (style.maskImage !== mask) style.maskImage = mask;
  }
}
