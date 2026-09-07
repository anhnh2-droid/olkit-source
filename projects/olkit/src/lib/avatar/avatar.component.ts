import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type AvatarShape = 'rounded' | 'circle';

@Component({
  selector: 'ol-avatar',
  standalone: true,
  templateUrl: './avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  readonly src = input<string>('');
  readonly alt = input<string>('');
  readonly size = input<AvatarSize>('md');
  readonly shape = input<AvatarShape>('circle');
  readonly bordered = input<boolean>(false);
  readonly status = input<'online' | 'offline' | 'busy' | 'away' | null>(null);
}
