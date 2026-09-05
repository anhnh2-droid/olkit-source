import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-card',
  standalone: true,
  templateUrl: './card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  readonly href = input<string | null>(null);
  readonly imgSrc = input<string | null>(null);
  readonly imgAlt = input<string>('');
  readonly horizontal = input<boolean>(false);
}
