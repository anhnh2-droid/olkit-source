import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { AvatarComponent } from '../avatar/avatar.component';
import { IconComponent } from '../icon/icon.component';

export type ChatSender = 'user' | 'bot' | 'other';

@Component({
  selector: 'ol-chat-bubble',
  standalone: true,
  imports: [CommonModule, AvatarComponent, IconComponent, NgTemplateOutlet],
  templateUrl: './chat-bubble.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatBubbleComponent {
  readonly sender = input<ChatSender>('bot');
  readonly senderName = input<string>('');
  readonly time = input<string>('');
  readonly avatar = input<string>('');
  readonly avatarText = input<string>('');
  readonly status = input<'sending' | 'sent' | 'read' | 'delivered'>('read');
}
