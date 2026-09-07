import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-footer',
  standalone: true,
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  readonly container = input<boolean>(true);

  // Logic to be implemented
}
