import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-progress-doc',
  standalone: true,
  imports: [CommonModule, ProgressComponent, DocExampleComponent],
  templateUrl: './progress-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressDocComponent {
  readonly currentProgress = signal<number>(45);

  readonly progressCode = `<ol-progress
  [progress]="45"
  label="Tiến độ hoàn thành"
  [showProgress]="true"
  color="blue"
/>

<ol-progress [progress]="70" color="green" size="lg" />

<ol-progress [progress]="90" color="red" size="md" />`;
}
