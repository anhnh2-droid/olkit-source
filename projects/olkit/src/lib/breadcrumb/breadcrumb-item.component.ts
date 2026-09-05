import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'fb-breadcrumb-item',
  standalone: true,
  templateUrl: './breadcrumb-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbItemComponent {
  readonly href = input<string | null>(null);
  readonly isHome = input<boolean>(false);

  // Logic to be implemented
}
