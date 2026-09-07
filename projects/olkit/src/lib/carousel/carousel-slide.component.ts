import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-carousel-slide',
  standalone: true,
  templateUrl: './carousel-slide.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarouselSlideComponent {
  readonly active = input<boolean>(false);

  // Logic to be implemented
}
