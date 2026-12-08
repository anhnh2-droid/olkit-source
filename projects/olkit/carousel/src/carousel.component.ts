import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';

@Component({
  selector: 'ol-carousel',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './carousel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Host phải chiếm trọn bề ngang cha. Không có dòng này thì khi cha là
    // `flex`, host co theo nội dung — đo được carousel rộng 58px trong cha
    // 610px. Cùng bệnh với `ol-autocomplete` (BUG-006 mục 2).
    class: 'block w-full',
  },
  providers: [
    provideOlIcons({
      'chevron-left':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m15 6l-6 6l6 6"/></svg>',
      'chevron-right':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m9 18l6-6l-6-6"/></svg>',
    }),
  ],
})
export class OlCarousel implements AfterContentInit {
  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.el = inject(ElementRef<HTMLElement>);
  }

  private readonly el: ElementRef<HTMLElement>;

  readonly activeIndex = model<number>(0);

  /**
   * Số slide. Mặc định 0 nghĩa là **tự đếm** từ số con trong track — component
   * phải biết nội dung nó chứa, không bắt nơi gọi đếm tay. Truyền giá trị > 0
   * để ghi đè.
   */
  readonly slideCountInput = input<number>(0, { alias: 'slideCount' });

  private readonly countedSlides = signal<number>(0);

  /**
   * Làm sạch TRƯỚC khi ai đó dựng mảng từ nó.
   *
   * Template cũ viết `[].constructor(slideCount())`, mà `Array(n)` NÉM
   * "Invalid array length" với n âm hoặc n lẻ. Đo /carousel: đặt
   * `slideCount = -1` là ném ngay, và Angular ngừng cập nhật computed sau lỗi
   * nên component hỏng luôn. `undefined` từ binding cũng lọt xuống đây.
   *
   * Trần 200 chặn `slideCount = 999999` dựng gần một triệu nút chỉ báo.
   */
  readonly slideCount = computed(() => {
    const raw = this.slideCountInput() || this.countedSlides();
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(n, 200);
  });

  /** Mảng cho `@for` chỉ báo — dựng ở đây thay vì `[].constructor()` trong template. */
  readonly indicatorList = computed(() => [...Array(this.slideCount()).keys()]);

  ngAfterContentInit(): void {
    const track = (this.el.nativeElement as HTMLElement).querySelector('[data-track]');
    this.countedSlides.set(track ? track.children.length : 0);
  }
  readonly indicators = input<boolean>(true);
  readonly controls = input<boolean>(true);

  prev(): void {
    const total = this.slideCount();
    if (total <= 1) return;
    const current = this.activeIndex();
    this.activeIndex.set((current - 1 + total) % total);
  }

  next(): void {
    const total = this.slideCount();
    if (total <= 1) return;
    const current = this.activeIndex();
    this.activeIndex.set((current + 1) % total);
  }

  goTo(index: number): void {
    this.activeIndex.set(index);
  }
}
