import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type InputSize = 'sm' | 'md' | 'lg' | 'xl';
export type InputState = 'default' | 'error' | 'success' | 'warning';

@Component({
  selector: 'ol-input',
  standalone: true,
  imports: [FormsModule],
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
  readonly readonly = input<boolean>(false);
  readonly size = input<InputSize>('md');
  readonly state = input<InputState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly labelIcon = input<boolean>(false);
  readonly labelTooltip = input<string>('');
  readonly prefixText = input<string>('');
  readonly suffixText = input<string>('');
  readonly addOnIcon = input<boolean>(false);
  readonly leftIcon = input<boolean>(false);
  readonly rightIcon = input<boolean>(false);
  readonly rightHelperText = input<string>('');
  readonly id = input<string>('');
}


