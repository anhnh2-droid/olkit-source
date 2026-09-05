import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BadgeComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-badge-doc',
  standalone: true,
  imports: [CommonModule, BadgeComponent, DocExampleComponent],
  templateUrl: './badge-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeDocComponent {
  readonly defaultBadgesCode = `<ol-badge color="default">Default</ol-badge>
<ol-badge color="dark">Dark</ol-badge>
<ol-badge color="red">Red</ol-badge>
<ol-badge color="green">Green</ol-badge>
<ol-badge color="yellow">Yellow</ol-badge>`;

  readonly pillBadgesCode = `<ol-badge color="default" [rounded]="true">Default Pill</ol-badge>
<ol-badge color="green" [rounded]="true">Success Pill</ol-badge>
<ol-badge color="red" [rounded]="true">Danger Pill</ol-badge>`;
}
