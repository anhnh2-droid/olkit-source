import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'ol-carousel',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './carousel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarouselComponent {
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
