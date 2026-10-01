import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-mobile-sidebar',
  standalone: true,
  imports: [],
  templateUrl: './mobile-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileSidebarComponent {}
