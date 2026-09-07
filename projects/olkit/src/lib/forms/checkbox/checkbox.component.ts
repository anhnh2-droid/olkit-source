import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

let uniqueCheckboxId = 0;

@Component({
  selector: 'ol-checkbox',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxComponent {
  readonly checked = model<boolean>(false);
  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly id = input<string>('');

  /** Falls back to an auto-generated id so the label stays associated with the input even when consumers don't pass one. */
  private readonly generatedId = `ol-checkbox-${uniqueCheckboxId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);
}

