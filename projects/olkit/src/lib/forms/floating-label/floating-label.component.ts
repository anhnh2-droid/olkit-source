import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'ol-floating-label',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './floating-label.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatingLabelComponent {
  readonly value = model<string>('');
  readonly label = input<string>('Floating label');
  readonly type = input<string>('text');
  readonly disabled = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly id = input<string>('');
}

