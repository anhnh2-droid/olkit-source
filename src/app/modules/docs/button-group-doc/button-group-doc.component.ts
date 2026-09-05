import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent, ButtonGroupComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-button-group-doc',
  standalone: true,
  imports: [CommonModule, ButtonComponent, ButtonGroupComponent, DocExampleComponent],
  templateUrl: './button-group-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupDocComponent {
  readonly buttonGroupCode = `<ol-button-group>
  <ol-button color="alternative">Profile</ol-button>
  <ol-button color="alternative">Settings</ol-button>
  <ol-button color="alternative">Messages</ol-button>
</ol-button-group>`;
}
