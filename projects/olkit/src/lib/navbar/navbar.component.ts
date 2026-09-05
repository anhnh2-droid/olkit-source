import { ChangeDetectionStrategy, Component, model } from '@angular/core';

@Component({
  selector: 'ol-navbar',
  standalone: true,
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly isCollapsed = model<boolean>(true);

  toggle(): void {
    this.isCollapsed.update((v) => !v);
  }
}
