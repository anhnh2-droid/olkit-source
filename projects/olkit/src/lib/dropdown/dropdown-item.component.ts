import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'ol-dropdown-item',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './dropdown-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownItemComponent {
  readonly href = input<string | null>(null);
  readonly itemClick = output<MouseEvent>();

  handleClick(event: MouseEvent): void {
    this.itemClick.emit(event);
  }
}
