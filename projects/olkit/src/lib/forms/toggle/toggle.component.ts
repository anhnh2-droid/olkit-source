import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type ToggleSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ol-toggle',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './toggle.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleComponent {
  readonly checked = model<boolean>(false);
  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly size = input<ToggleSize>('md');
  readonly id = input<string>('');
}

