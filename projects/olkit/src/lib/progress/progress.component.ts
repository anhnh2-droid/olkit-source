import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ProgressColor = 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'indigo';
export type ProgressSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'ol-progress',
  standalone: true,
  templateUrl: './progress.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressComponent {
  readonly progress = input<number>(0);
  readonly color = input<ProgressColor>('blue');
  readonly size = input<ProgressSize>('md');
  readonly label = input<string>('');
  readonly showProgress = input<boolean>(false);
}
