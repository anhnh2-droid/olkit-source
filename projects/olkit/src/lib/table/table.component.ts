import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'fb-table',
  standalone: true,
  templateUrl: './table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableComponent {
  readonly striped = input<boolean>(false);
  readonly hoverable = input<boolean>(false);

  // Logic to be implemented
}
