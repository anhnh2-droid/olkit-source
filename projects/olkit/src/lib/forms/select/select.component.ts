import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectState = 'default' | 'error' | 'success';

export interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
}

@Component({
  selector: 'ol-select',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectComponent {
  readonly value = model<any>(null);
  readonly options = input<SelectOption[]>([]);
  readonly label = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly size = input<SelectSize>('md');
  readonly helperText = input<string>('');
  readonly state = input<SelectState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly leftIcon = input<boolean>(false);
  readonly id = input<string>('');
}

