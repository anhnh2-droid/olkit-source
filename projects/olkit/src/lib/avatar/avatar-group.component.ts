import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarSize } from './avatar.component';

@Component({
  selector: 'ol-avatar-group',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './avatar-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupComponent {
  readonly size = input<AvatarSize>('base');
  readonly counter = input<string | number | null>(null);
  readonly counterAriaLabel = input<string>('Thành viên khác');
}

