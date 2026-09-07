import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

let uniqueRadioId = 0;

@Component({
  selector: 'ol-radio',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './radio.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioComponent {
  readonly name = input<string>('');
  readonly value = input<any>(null);
  readonly selectedValue = model<any>(null);
  readonly modelValue = model<any>(null);
  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly id = input<string>('');

  /** Falls back to an auto-generated id so the label stays associated with the input even when consumers don't pass one. */
  private readonly generatedId = `ol-radio-${uniqueRadioId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);

  get currentValue(): any {
    return this.selectedValue() !== null ? this.selectedValue() : this.modelValue();
  }

  onModelChange(val: any): void {
    this.selectedValue.set(val);
    this.modelValue.set(val);
  }
}

