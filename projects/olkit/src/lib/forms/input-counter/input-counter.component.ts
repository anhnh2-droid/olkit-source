import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'fb-input-counter',
  standalone: true,
  templateUrl: './input-counter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputCounterComponent {
  readonly value = model<number>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);

  increment(): void {
    // Logic to be implemented
  }

  decrement(): void {
    // Logic to be implemented
  }
}
