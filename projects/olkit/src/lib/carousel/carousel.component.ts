import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'ol-carousel',
  standalone: true,
  templateUrl: './carousel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarouselComponent {
  readonly activeIndex = model<number>(0);
  readonly slideCount = input<number>(0);
  readonly indicators = input<boolean>(true);
  readonly controls = input<boolean>(true);

  prev(): void {
    // Logic to be implemented
  }

  next(): void {
    // Logic to be implemented
  }

  goTo(index: number): void {
    // Logic to be implemented
  }
}
