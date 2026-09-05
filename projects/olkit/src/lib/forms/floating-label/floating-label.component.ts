import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'fb-floating-label',
  standalone: true,
  templateUrl: './floating-label.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatingLabelComponent {
  readonly value = model<string>('');
  readonly label = input<string>('Floating label');
  readonly type = input<string>('text');

  // Logic to be implemented
}
