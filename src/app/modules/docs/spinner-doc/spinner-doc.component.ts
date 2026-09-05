import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpinnerComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-spinner-doc',
  standalone: true,
  imports: [CommonModule, SpinnerComponent, DocExampleComponent],
  templateUrl: './spinner-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerDocComponent {
  readonly spinnerCode = `<ol-spinner size="sm" color="blue" />
<ol-spinner size="md" color="green" />
<ol-spinner size="lg" color="red" />
<ol-spinner size="xl" color="purple" />`;
}
