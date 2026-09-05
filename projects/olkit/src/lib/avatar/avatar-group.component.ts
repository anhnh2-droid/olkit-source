import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ol-avatar-group',
  standalone: true,
  templateUrl: './avatar-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupComponent {}
