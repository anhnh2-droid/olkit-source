import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ol-skeleton',
  standalone: true,
  templateUrl: './skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {}
