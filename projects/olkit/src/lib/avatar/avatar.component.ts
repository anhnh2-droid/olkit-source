import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { CommonModule } from '@angular/common';

export type AvatarSize = '2xs' | 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type AvatarShape = 'rounded' | 'circle';
export type AvatarStatus = 'online' | 'offline' | 'alternative' | 'busy' | 'away';

@Component({
  selector: 'ol-avatar',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  readonly src = input<string>('');
  readonly alt = input<string>('');
  readonly text = input<string>('');
  readonly initials = input<string>('');
  readonly size = input<AvatarSize>('base');
  readonly shape = input<AvatarShape>('circle');
  readonly bordered = input<boolean>(false);
  readonly status = input<AvatarStatus | null>(null);
  readonly statusPosition = input<'bottom-right' | 'top-right'>('bottom-right');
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
