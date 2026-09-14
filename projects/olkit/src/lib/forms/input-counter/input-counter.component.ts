import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { IconComponent } from '../../icon/icon.component';

export type InputCounterSize = 'sm' | 'md' | 'lg';

let nextInputCounterId = 0;

@Component({
  selector: 'ol-input-counter',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './input-counter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputCounterComponent {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-input-counter-${nextInputCounterId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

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
