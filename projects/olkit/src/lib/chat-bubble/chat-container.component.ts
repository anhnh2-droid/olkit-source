import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-chat-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chat-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatContainerComponent {
  readonly title = input<string>('Hội thoại trực tuyến');
  readonly status = input<string>('Đang hoạt động');
}
