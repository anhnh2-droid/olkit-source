import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-rating',
  standalone: true,
  templateUrl: './rating.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingComponent {
  readonly rating = input<number>(5);
  readonly max = input<number>(5);
}
