import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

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

  get currentValue(): any {
    return this.selectedValue() !== null ? this.selectedValue() : this.modelValue();
  }

  onModelChange(val: any): void {
    this.selectedValue.set(val);
    this.modelValue.set(val);
  }
}

