import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-sidebar-group',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarGroupComponent {
  readonly title = input<string>('');
}
