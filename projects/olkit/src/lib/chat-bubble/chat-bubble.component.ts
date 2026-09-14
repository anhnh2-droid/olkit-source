import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { AvatarComponent } from '../avatar/avatar.component';
import { IconComponent } from '../icon/icon.component';

export type ChatSender = 'user' | 'bot' | 'other';

export type ChatBubbleStatus = 'sending' | 'sent' | 'delivered' | 'read';

/** Nhãn hiển thị + icon cho từng trạng thái. */
export const CHAT_BUBBLE_STATUS: Record<ChatBubbleStatus, { nhan: string; icon: string }> = {
  sending: { nhan: 'Đang gửi', icon: 'clock-circle' },
  sent: { nhan: 'Đã gửi', icon: 'check-circle' },
  delivered: { nhan: 'Đã nhận', icon: 'check-circle' },
  read: { nhan: 'Đã xem', icon: 'check-circle' },
};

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
  /**
   * Trạng thái gửi tin. Figma khai `Status` là **TEXT property** (chuỗi tự do),
   * nhưng bốn giá trị này là vòng đời có thật của một tin nhắn nên giữ union.
   *
   * Trước đây chỉ `read` có icon, ba giá trị kia in thẳng mã tiếng Anh qua
   * `capitalize` — giữa một trang tiếng Việt thì hiện ra "Sending", "Sent",
   * "Delivered". Nay mỗi trạng thái có nhãn tiếng Việt và icon riêng.
   */
  readonly status = input<ChatBubbleStatus>('read');

  /** Nhãn + icon của trạng thái hiện tại; template chỉ việc đọc. */
  readonly statusInfo = computed(() => CHAT_BUBBLE_STATUS[this.status()]);
}
