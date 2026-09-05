import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent, AvatarGroupComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-avatar-doc',
  standalone: true,
  imports: [CommonModule, AvatarComponent, AvatarGroupComponent, DocExampleComponent],
  templateUrl: './avatar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarDocComponent {
  readonly avatarSizesCode = `<ol-avatar size="sm" />
<ol-avatar size="md" />
<ol-avatar size="lg" />
<ol-avatar size="xl" />`;

  readonly avatarGroupCode = `<ol-avatar-group>
  <ol-avatar size="md" [bordered]="true" />
  <ol-avatar size="md" [bordered]="true" />
  <ol-avatar size="md" [bordered]="true" />
</ol-avatar-group>`;
}
