import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'ol-select',
  standalone: true,
  templateUrl: './select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectComponent {
  readonly value = model<any>(null);
  readonly label = input<string>('');
  readonly disabled = input<boolean>(false);
}
