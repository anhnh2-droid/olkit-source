import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-navbar-item',
  standalone: true,
  templateUrl: './navbar-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarItemComponent {
  readonly href = input<string>('#');
  readonly active = input<boolean>(false);
}
