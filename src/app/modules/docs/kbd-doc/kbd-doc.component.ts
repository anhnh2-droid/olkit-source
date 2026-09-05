import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KbdComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-kbd-doc',
  standalone: true,
  imports: [CommonModule, KbdComponent, DocExampleComponent],
  templateUrl: './kbd-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KbdDocComponent {
  readonly kbdCode = `<ol-kbd>Ctrl</ol-kbd>
<span>+</span>
<ol-kbd>Shift</ol-kbd>
<span>+</span>
<ol-kbd>K</ol-kbd>`;
}
