import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ol-timeline-item',
  standalone: true,
  templateUrl: './timeline-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineItemComponent {
  readonly date = input<string>('');
  readonly title = input<string>('');

  // Logic to be implemented
}
