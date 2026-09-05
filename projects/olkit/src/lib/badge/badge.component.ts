import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeColor = 'default' | 'dark' | 'red' | 'green' | 'yellow' | 'indigo' | 'purple' | 'pink';
export type BadgeSize = 'xs' | 'sm';

@Component({
  selector: 'ol-badge',
  standalone: true,
  templateUrl: './badge.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  readonly color = input<BadgeColor>('default');
  readonly size = input<BadgeSize>('xs');
  readonly rounded = input<boolean>(false);
  readonly href = input<string | null>(null);
}
