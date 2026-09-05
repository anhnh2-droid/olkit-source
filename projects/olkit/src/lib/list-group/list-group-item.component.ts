import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'fb-list-group-item',
  standalone: true,
  templateUrl: './list-group-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListGroupItemComponent {
  readonly active = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly href = input<string | null>(null);

  readonly itemClick = output<MouseEvent>();

  handleClick(event: MouseEvent): void {
    // Logic to be implemented
  }
}
