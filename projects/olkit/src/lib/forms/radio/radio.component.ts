import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'ol-radio',
  standalone: true,
  templateUrl: './radio.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioComponent {
  readonly name = input<string>('');
  readonly value = input<any>(null);
  readonly modelValue = model<any>(null);
  readonly label = input<string>('');
  readonly disabled = input<boolean>(false);
}
