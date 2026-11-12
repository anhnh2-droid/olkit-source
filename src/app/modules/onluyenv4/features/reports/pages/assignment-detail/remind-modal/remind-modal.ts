import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';
import { OlIcon } from '@edmicro/olkit-icons';
import { NotifyService } from '../../../../../core/services/notify.service';
import {
  NOTICE_REMINDER,
  type ReminderNotice,
} from '../../../../../shared/models/assignment-report.types';
import {
  noticeDueShort,
  reminderIntro,
  reminderText,
} from '../../../../../shared/utils/deadline-extension';

/**
 * Popup "Nhắc nhở làm bài" — Figma `196:1819`, mở từ nút "Nhắc HS chưa làm" của Chi tiết bài tập
 * (người dùng 2026-11-11). Tin nhắn soạn sẵn cho phụ huynh/học sinh, liệt kê các em CHƯA làm;
 * "Sao chép tin nhắn" chép bản chữ thường (`reminderText`) để dán vào Zalo/Messenger.
 * Rộng 560px như mọi popup của màn. Link bài là GIẢ ĐỊNH từ mã bài mock.
 */
@Component({
  selector: 'app-remind-modal',
  standalone: true,
  imports: [OlButton, OlIcon, OlModal],
  templateUrl: './remind-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RemindModal {
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);
  readonly notice = input<ReminderNotice | null>(null);

  readonly reminder = NOTICE_REMINDER;
  readonly intro = computed(() => {
    const n = this.notice();
    return n ? reminderIntro(n) : '';
  });
  readonly assignedText = computed(() => {
    const n = this.notice();
    return n ? noticeDueShort(n.assignedAt) : '';
  });
  readonly dueText = computed(() => {
    const n = this.notice();
    return n ? noticeDueShort(n.dueAt) : '';
  });

  async copy(): Promise<void> {
    const n = this.notice();
    if (!n) return;
    try {
      await navigator.clipboard.writeText(reminderText(n));
      this.notify.success('Đã sao chép tin nhắn.');
    } catch {
      this.notify.error('Không sao chép được — hãy chọn và sao chép tin nhắn bằng tay.');
    }
  }
}
