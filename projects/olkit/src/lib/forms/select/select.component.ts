import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectState = 'default' | 'error' | 'success';

export interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
}

let nextSelectId = 0;

@Component({
  selector: 'ol-select',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectComponent {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-select-${nextSelectId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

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

