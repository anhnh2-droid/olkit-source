import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export type InputSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ol-input',
  standalone: true,
  templateUrl: './input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputComponent {
  readonly value = model<string>('');
  readonly type = input<string>('text');
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly helperText = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly size = input<InputSize>('md');
}
