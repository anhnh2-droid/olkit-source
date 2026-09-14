import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-table',
  standalone: true,
  templateUrl: './table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTable {
  readonly striped = input<boolean>(false);
  readonly hoverable = input<boolean>(false);

  // Logic to be implemented
}
