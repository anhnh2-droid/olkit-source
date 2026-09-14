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
import { OlIcon } from '../icon/icon.component';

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
})
export class OlCarousel implements AfterContentInit {
  private readonly el = inject(ElementRef<HTMLElement>);

  readonly activeIndex = model<number>(0);

  /**
   * Số slide. Mặc định 0 nghĩa là **tự đếm** từ số con trong track — component
   * phải biết nội dung nó chứa, không bắt nơi gọi đếm tay. Truyền giá trị > 0
   * để ghi đè.
   */
  readonly slideCountInput = input<number>(0, { alias: 'slideCount' });

  private readonly soConDaDem = signal<number>(0);

  readonly slideCount = computed(() => this.slideCountInput() || this.soConDaDem());

  ngAfterContentInit(): void {
    const track = (this.el.nativeElement as HTMLElement).querySelector('[data-track]');
    this.soConDaDem.set(track ? track.children.length : 0);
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
