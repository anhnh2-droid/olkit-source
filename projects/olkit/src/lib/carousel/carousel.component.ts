import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { OlIcon } from '../icon/icon.component';

@Component({
  selector: 'ol-carousel',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './carousel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlCarousel {
  readonly activeIndex = model<number>(0);
  readonly slideCount = input<number>(0);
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
