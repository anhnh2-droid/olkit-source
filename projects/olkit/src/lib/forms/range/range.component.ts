import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'fb-range',
  standalone: true,
  templateUrl: './range.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RangeComponent {
  readonly value = model<number>(50);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly label = input<string>('');
  readonly disabled = input<boolean>(false);

  // Logic to be implemented
}
