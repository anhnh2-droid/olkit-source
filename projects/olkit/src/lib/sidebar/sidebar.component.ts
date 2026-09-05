import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'fb-sidebar',
  standalone: true,
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  // Logic to be implemented
}
