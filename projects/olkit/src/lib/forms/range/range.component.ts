import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'ol-range',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './range.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RangeComponent {
  readonly value = model<number>(50);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly label = input<string>('');
  readonly helperText = input<string>('');
  readonly showValue = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly id = input<string>('');
}

