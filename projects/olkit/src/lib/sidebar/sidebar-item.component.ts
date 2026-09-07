import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-sidebar-item',
  standalone: true,
  templateUrl: './sidebar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarItemComponent {
  readonly href = input<string>('#');
  readonly icon = input<string>('');

  // Logic to be implemented
}
