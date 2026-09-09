import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type JumbotronVariant = 'brand' | 'dark' | 'gradient' | 'light';

@Component({
  selector: 'ol-jumbotron',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './jumbotron.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JumbotronComponent {
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly badgeText = input<string>('');
  readonly variant = input<JumbotronVariant>('gradient');
}
