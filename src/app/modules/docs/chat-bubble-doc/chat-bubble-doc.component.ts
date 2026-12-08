import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlChatBubble, OlChatContainer } from '@edmicro/olkit/chat-bubble';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info, lucide_message_circle, lucide_sparkles } from '@edmicro/olkit-icons/lucide';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot' | 'other';
  senderName: string;
  timestamp: string;
  avatarText: string;
  avatar?: string;
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

@Component({
  selector: 'app-chat-bubble-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlChatBubble,
    OlChatContainer,
    OlIcon,
    OlAvatar,
    OlBadge,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './chat-bubble-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info, lucide_message_circle, lucide_sparkles })],
})
export class ChatBubbleDocComponent {
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'sender',
      type: 'select',
      options: ['user', 'bot', 'other'],
      // `user` chứ không phải `bot`: khối trạng thái gửi CHỈ render ở nhánh
      // người gửi, nên để `bot` thì control `status` không đổi được gì.
      value: 'user',
      default: 'bot',
      hint: 'Quyết định phía trái/phải và màu nền',
    },
    { name: 'senderName', type: 'text', value: 'Trợ lý Ôn Luyện', default: '' },
    { name: 'time', type: 'text', value: '09:24', default: '' },
    { name: 'avatarText', type: 'text', value: 'OL', default: '' },
    {
      name: 'status',
      type: 'select',
      options: ['sending', 'sent', 'delivered', 'read'],
      value: 'read',
      default: 'read',
    },
    { name: 'avatar', type: 'icon', value: '', default: '' },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  readonly matrixSenders = ['user', 'bot', 'other'];
  readonly matrixStatuses = ['sending', 'sent', 'delivered', 'read'];

  readonly senderHints: Record<string, string> = {
    user: 'Người dùng — bong bóng bên phải, nền brand',
    bot: 'Trợ lý — bên trái, nền xám',
    other: 'Người khác trong nhóm — bên trái, có tên',
  };

  // Data mẫu cho conversation history
  readonly conversationHistory: Message[] = [
    {
      id: '1',
      content: 'Chào bạn! Mình có thể giúp gì cho bạn trong chuyên đề Hình học không gian hôm nay?',
      sender: 'bot',
      senderName: 'Trợ lý AI Ôn Luyện',
      timestamp: '09:15',
      avatarText: 'AI',
      status: 'sent',
    },
    {
      id: '2',
      content: 'Nhờ AI hướng dẫn giúp mình cách tính khoảng cách từ một điểm đến mặt phẳng với ạ!',
      sender: 'user',
      senderName: 'Bạn',
      timestamp: '09:16',
      avatarText: 'MA',
      status: 'read',
    },
    {
      id: '3',
      content:
        'Để tính khoảng cách từ điểm M đến mặt phẳng (P), có 2 phương pháp phổ biến: Phương pháp hình học thuần túy hoặc Tọa độ hóa Oxyz.',
      sender: 'bot',
      senderName: 'Trợ lý AI Ôn Luyện',
      timestamp: '09:16',
      avatarText: 'AI',
      status: 'sent',
    },
  ];

  readonly groupChatMessages: Message[] = [
    {
      id: '1',
      content: 'Thầy ơi, cho em hỏi về cách giải phương trình logarit ạ!',
      sender: 'other',
      senderName: 'Nguyễn Minh Anh',
      timestamp: '14:20',
      avatarText: 'MA',
      status: 'read',
    },
    {
      id: '2',
      content: 'Em cần lưu ý điều kiện xác định trước nhé. Biểu thức trong log phải dương.',
      sender: 'other',
      senderName: 'Thầy Hoàng Long',
      timestamp: '14:22',
      avatarText: 'HL',
      status: 'read',
    },
    {
      id: '3',
      content: 'Em hiểu rồi ạ, cảm ơn thầy!',
      sender: 'user',
      senderName: 'Bạn',
      timestamp: '14:23',
      avatarText: 'TB',
      status: 'delivered',
    },
  ];

  // HTML code examples
  readonly example1Code = `<div class="flex items-end justify-end gap-2">
  <div class="flex flex-col items-end max-w-lg">
    <p class="text-xs text-body mb-1 px-2">{{ message.senderName }}</p>
    <div class="rounded-md rounded-br-sm px-4 py-3 bg-brand">
      <p class="text-sm text-white">{{ message.content }}</p>
    </div>
    <p class="text-xs text-body-subtle mt-1 px-2">{{ message.time }}</p>
  </div>
  <ol-avatar [text]="message.avatarText" size="sm" />
</div>`;

  readonly example2Code = `<div class="flex items-end justify-start gap-2">
  <div class="w-8 h-8 rounded-full bg-brand-soft flex items-center justify-center">
    <ol-icon name="sparkles" size="sm" class="text-fg-brand" />
  </div>
  <div class="flex flex-col items-start max-w-lg">
    <p class="text-xs text-body mb-1 px-2">{{ botMessage.senderName }}</p>
    <div class="rounded-md rounded-bl-sm px-4 py-3 bg-neutral-primary border border-default">
      <p class="text-sm text-heading">{{ botMessage.content }}</p>
    </div>
    <p class="text-xs text-body-subtle mt-1 px-2">{{ botMessage.time }}</p>
  </div>
</div>`;

  readonly example3Code = `<div class="space-y-4">
  <div *ngFor="let msg of conversationHistory">
    <ol-chat-bubble 
      [sender]="msg.sender"
      [senderName]="msg.senderName"
      [time]="msg.timestamp"
      [avatarText]="msg.avatarText"
      [status]="msg.status">
      {{ msg.content }}
    </ol-chat-bubble>
  </div>
</div>`;

  readonly example5Code = `<div class="flex items-end justify-start gap-2">
  <div class="w-8 h-8 rounded-full bg-brand-soft flex items-center justify-center">
    <ol-icon name="sparkles" size="sm" class="text-fg-brand" />
  </div>
  <div class="rounded-md rounded-bl-sm px-4 py-3 bg-neutral-primary border border-default">
    <div class="flex gap-1">
      <span class="w-2 h-2 bg-neutral-quaternary rounded-full animate-bounce"></span>
      <span class="w-2 h-2 bg-neutral-quaternary rounded-full animate-bounce" style="animation-delay: 0.1s"></span>
      <span class="w-2 h-2 bg-neutral-quaternary rounded-full animate-bounce" style="animation-delay: 0.2s"></span>
    </div>
  </div>
</div>`;

  readonly example6Code = `<ol-chat-bubble 
  sender="user"
  senderName="Bạn"
  time="09:30"
  avatarText="MA"
  status="read">
  Cảm ơn thầy nhiều ạ!
</ol-chat-bubble>`;

  readonly example7Code = `<div class="space-y-4">
  <div *ngFor="let msg of groupChatMessages">
    <ol-chat-bubble 
      [sender]="msg.sender"
      [senderName]="msg.senderName"
      [time]="msg.timestamp"
      [avatarText]="msg.avatarText"
      [status]="msg.status">
      {{ msg.content }}
    </ol-chat-bubble>
  </div>
</div>`;

  // Standalone TS code for each example
  readonly example1Ts = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-chat-outgoing-demo',
  standalone: true,
  imports: [OlAvatar],
  templateUrl: './chat-outgoing-demo.component.html'
})
export class ChatOutgoingDemoComponent {
  readonly message = {
    sender: 'user',
    senderName: 'Bạn',
    time: '09:16',
    avatarText: 'MA',
    content: 'Nhờ AI hướng dẫn giúp mình cách tính khoảng cách từ một điểm đến mặt phẳng với ạ!'
  };
}`;

  readonly example2Ts = `import { Component } from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-chat-incoming-demo',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './chat-incoming-demo.component.html'
})
export class ChatIncomingDemoComponent {
  readonly botMessage = {
    senderName: 'Trợ lý AI Ôn Luyện',
    time: '09:15',
    content: 'Chào bạn! Mình có thể giúp gì cho bạn trong chuyên đề Hình học không gian hôm nay?'
  };
}`;

  readonly example3Ts = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlChatBubble } from '@edmicro/olkit/chat-bubble';

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot' | 'other';
  senderName: string;
  timestamp: string;
  avatarText: string;
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

@Component({
  selector: 'app-chat-history-demo',
  standalone: true,
  imports: [CommonModule, OlChatBubble],
  templateUrl: './chat-history-demo.component.html'
})
export class ChatHistoryDemoComponent {
  readonly conversationHistory: Message[] = [
    {
      id: '1',
      content: 'Chào bạn! Mình có thể giúp gì cho bạn trong chuyên đề Hình học không gian hôm nay?',
      sender: 'bot',
      senderName: 'Trợ lý AI Ôn Luyện',
      timestamp: '09:15',
      avatarText: 'AI',
      status: 'sent'
    },
    {
      id: '2',
      content: 'Nhờ AI hướng dẫn giúp mình cách tính khoảng cách từ một điểm đến mặt phẳng với ạ!',
      sender: 'user',
      senderName: 'Bạn',
      timestamp: '09:16',
      avatarText: 'MA',
      status: 'read'
    },
    {
      id: '3',
      content: 'Để tính khoảng cách từ điểm M đến mặt phẳng (P), có 2 phương pháp phổ biến: Phương pháp hình học thuần túy hoặc Tọa độ hóa Oxyz.',
      sender: 'bot',
      senderName: 'Trợ lý AI Ôn Luyện',
      timestamp: '09:16',
      avatarText: 'AI',
      status: 'sent'
    }
  ];
}`;

  // `example4Ts` đã gỡ: mã mẫu MỒ CÔI. Dãy chuỗi `Code` nhảy từ 3 sang 5
  // (không có `example4Code`), nên số thứ tự Ts lệch một bậc so với số demo.
  // Đối chiếu bằng selector trong từng chuỗi thì mọi demo ĐÃ có Ts đúng của
  // mình: demo 3 -> example3Ts (chat-history), demo 4 -> example5Ts
  // (chat-typing), demo 5 -> example6Ts (chat-status), demo 6 -> example7Ts
  // (chat-group). Riêng example4Ts (chat-dialog) không ứng với demo nào.

  readonly example5Ts = `import { Component } from '@angular/core';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-chat-typing-demo',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './chat-typing-demo.component.html'
})
export class ChatTypingDemoComponent {
  readonly isAiTyping = true;
}`;

  readonly example6Ts = `import { Component } from '@angular/core';
import { OlChatBubble } from '@edmicro/olkit/chat-bubble';

@Component({
  selector: 'app-chat-status-demo',
  standalone: true,
  imports: [OlChatBubble],
  templateUrl: './chat-status-demo.component.html'
})
export class ChatStatusDemoComponent {}`;

  readonly example7Ts = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlChatBubble } from '@edmicro/olkit/chat-bubble';

export interface GroupMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot' | 'other';
  senderName: string;
  timestamp: string;
  avatarText: string;
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

@Component({
  selector: 'app-chat-group-demo',
  standalone: true,
  imports: [CommonModule, OlChatBubble],
  templateUrl: './chat-group-demo.component.html'
})
export class ChatGroupDemoComponent {
  readonly groupChatMessages: GroupMessage[] = [
    {
      id: '1',
      content: 'Thầy ơi, cho em hỏi về cách giải phương trình logarit ạ!',
      sender: 'other',
      senderName: 'Nguyễn Minh Anh',
      timestamp: '14:20',
      avatarText: 'MA',
      status: 'read'
    },
    {
      id: '2',
      content: 'Em cần lưu ý điều kiện xác định trước nhé. Biểu thức trong log phải dương.',
      sender: 'other',
      senderName: 'Thầy Hoàng Long',
      timestamp: '14:22',
      avatarText: 'HL',
      status: 'read'
    },
    {
      id: '3',
      content: 'Em hiểu rồi ạ, cảm ơn thầy!',
      sender: 'user',
      senderName: 'Bạn',
      timestamp: '14:23',
      avatarText: 'TB',
      status: 'delivered'
    }
  ];
}`;

  readonly emptyStateHtml = `<div class="max-w-md mx-auto flex flex-col items-center justify-center p-8 text-center bg-neutral-primary rounded-lg border border-default shadow-sm">
  <div class="w-12 h-12 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="chat" size="base" class="text-fg-disabled" />
  </div>
  <h3 class="text-sm font-bold text-heading mb-1">Chưa có tin nhắn nào</h3>
  <p class="text-xs text-body-subtle mb-3">
    Hãy đặt câu hỏi để bắt đầu trò chuyện cùng trợ lý AI.
  </p>
  <ol-button color="brand" size="xs">Gửi tin nhắn</ol-button>
</div>`;

  readonly emptyStateTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-chat-empty-demo',
  standalone: true,
  imports: [OlIcon, OlButton],
  templateUrl: './chat-empty-demo.component.html'
})
export class ChatEmptyDemoComponent {}`;

  readonly containerHtml = `<ol-chat-container title="Trợ lý AI Ôn Luyện" status="Đang hoạt động">
  <ol-button slot="header-actions" color="light" size="xs">
    <ol-icon name="sparkles" size="sm" />
  </ol-button>

  @for (msg of conversationHistory; track msg.id) {
    <ol-chat-bubble
      [sender]="msg.sender"
      [senderName]="msg.senderName"
      [time]="msg.timestamp"
      [status]="msg.status"
    >
      {{ msg.content }}
    </ol-chat-bubble>
  }

  <div slot="footer" class="flex items-center gap-2">
    <input
      type="text"
      placeholder="Nhập câu hỏi của bạn…"
      class="flex-1 px-3 py-2 text-xs rounded-md bg-neutral-tertiary text-body border border-default outline-none"
    />
    <ol-button color="brand" size="xs">Gửi</ol-button>
  </div>
</ol-chat-container>`;

  readonly containerTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlChatBubble } from '@edmicro/olkit/chat-bubble';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { lucide_info, lucide_message_circle, lucide_sparkles } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-chat-container-demo',
  standalone: true,
  imports: [OlChatContainer, OlChatBubble, OlButton, OlIcon],
  templateUrl: './chat-container-demo.component.html'
})
export class ChatContainerDemoComponent {
  readonly conversationHistory = [
    {
      id: '1',
      content: 'Chào bạn! Mình có thể giúp gì cho bạn hôm nay?',
      sender: 'bot',
      senderName: 'Trợ lý AI Ôn Luyện',
      timestamp: '09:15',
      status: 'sent'
    }
  ];
}`;

  // API Properties cho OlChatBubble
  readonly chatApiProperties: DocApiProperty[] = [
    {
      name: 'sender',
      type: "'user' | 'bot' | 'other'",
      default: "'bot'",
      description: 'Đối tượng gửi tin nhắn (quy định màu nền và hướng căn lề).',
    },
    {
      name: 'senderName',
      type: 'input<string>',
      default: "''",
      description: 'Tên người gửi tin nhắn hiển thị phía trên bong bóng.',
    },
    {
      name: 'time',
      type: 'input<string>',
      default: "''",
      description: 'Thời gian gửi tin nhắn (VD: "09:15", "Hôm nay").',
    },
    {
      name: 'avatarText',
      type: 'input<string>',
      default: "''",
      description: 'Ký tự đại diện hiển thị trong avatar tròn.',
    },
    {
      name: 'status',
      type: "'sending' | 'sent' | 'delivered' | 'read'",
      default: "'read'",
      description: 'Trạng thái chuyển phát tin nhắn (chỉ áp dụng cho user).',
    },
    {
      name: 'avatar',
      type: 'string',
      default: "''",
      description: 'Đường dẫn ảnh đại diện của người gửi, hiển thị cạnh bong bóng.',
    },
  ];

  // API Properties cho OlChatContainer
  readonly containerApiProperties: DocApiProperty[] = [
    {
      name: 'title',
      type: 'input<string>',
      default: "'Hội thoại trực tuyến'",
      description: 'Tiêu đề hiển thị ở đầu khung hội thoại.',
    },
    {
      name: 'status',
      type: 'input<string>',
      default: "'Đang hoạt động'",
      description: 'Dòng trạng thái nhỏ dưới tiêu đề, dùng màu chữ thành công.',
    },
  ];
}
