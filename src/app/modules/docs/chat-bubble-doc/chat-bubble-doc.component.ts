import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatBubbleComponent, ChatContainerComponent, IconComponent } from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-chat-bubble-doc',
  standalone: true,
  imports: [CommonModule, ChatBubbleComponent, ChatContainerComponent, IconComponent, DocApiTableComponent],
  templateUrl: './chat-bubble-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatBubbleDocComponent {
  readonly chatApiProperties: DocApiProperty[] = [
    {
      name: 'sender',
      type: "'user' | 'bot' | 'other'",
      default: "'bot'",
      description: 'Vai trò người gửi để định vị bong bóng bên trái hoặc bên phải.',
    },
    {
      name: 'senderName',
      type: 'input<string>',
      default: "''",
      description: 'Tên người gửi tin nhắn.',
    },
    {
      name: 'time',
      type: 'input<string>',
      default: "''",
      description: 'Thời gian gửi tin nhắn.',
    },
    {
      name: 'status',
      type: "'sending' | 'sent' | 'read' | 'delivered'",
      default: "'read'",
      description: 'Trạng thái truyền nhận tin nhắn.',
    },
  ];
}

