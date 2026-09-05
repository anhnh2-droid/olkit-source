import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-skeleton-doc',
  standalone: true,
  imports: [CommonModule, SkeletonComponent, DocExampleComponent],
  templateUrl: './skeleton-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonDocComponent {
  readonly skeletonCode = `<ol-skeleton />`;
}
