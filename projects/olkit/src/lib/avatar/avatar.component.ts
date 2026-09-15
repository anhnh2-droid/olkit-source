import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlIcon } from '../icon/icon.component';
import { CommonModule } from '@angular/common';

export type AvatarSize = '2xs' | 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type AvatarShape = 'rounded' | 'circle';
export type AvatarStatus = 'online' | 'offline' | 'alternative' | 'busy' | 'away';

export type OlAvatarStatusPosition = 'bottom-right' | 'top-right';

@Component({
  selector: 'ol-avatar',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlAvatar {
  readonly src = input<string>('');
  readonly alt = input<string>('');
  readonly text = input<string>('');
  readonly initials = input<string>('');
  readonly size = input<AvatarSize>('base');
  readonly shape = input<AvatarShape>('circle');
  readonly bordered = input<boolean>(false);
  readonly status = input<AvatarStatus | null>(null);
  readonly statusPosition = input<OlAvatarStatusPosition>('bottom-right');
  readonly removable = input<boolean>(false);

  // Group label props
  readonly name = input<string>('');
  readonly helper = input<string>('');
  readonly showHelper = input<boolean>(true);

  readonly remove = output<MouseEvent>();

  onRemoveClick(event: MouseEvent): void {
    event.stopPropagation();
    this.remove.emit(event);
  }
}
