import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export type InputCounterSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ol-input-counter',
  standalone: true,
  templateUrl: './input-counter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputCounterComponent {
  readonly value = model<number>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly disabled = input<boolean>(false);
  readonly size = input<InputCounterSize>('md');
  readonly label = input<string>('');
  readonly helperText = input<string>('');
  readonly id = input<string>('');

  increment(): void {
    if (this.disabled()) return;
    const current = this.value() ?? 0;
    const nextVal = current + this.step();
    if (nextVal <= this.max()) {
      this.value.set(nextVal);
    }
  }

  decrement(): void {
    if (this.disabled()) return;
    const current = this.value() ?? 0;
    const nextVal = current - this.step();
    if (nextVal >= this.min()) {
      this.value.set(nextVal);
    }
  }
}

