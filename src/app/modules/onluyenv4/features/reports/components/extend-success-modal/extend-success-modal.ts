import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';
import { OlIcon } from '@edmicro/olkit-icons';
import { NotifyService } from '../../../../core/services/notify.service';
import {
  NOTICE_REMINDER,
  NOTICE_REMINDER_STUDENTS,
  type ExtensionNotice,
} from '../../../../shared/models/assignment-report.types';
import {
  noticeDueShort,
  noticeDueText,
  noticeIntro,
  noticeText,
} from '../../../../shared/utils/deadline-extension';

/**
 * Popup "Gia hạn thành công" — Figma `217:3308` (toàn lớp) và `259:1013` (gia hạn riêng, khi
 * `notice.students` có danh sách). Mở ngay sau khi lưu popup Gia hạn toàn lớp
 * (người dùng 2026-11-11: "motion màn này từ dưới lên thông báo thành công").
 *
 * - Trượt từ dưới lên + hiện dần (`starting:` = `@starting-style`, 400ms ease-out); máy bật
 *   "giảm chuyển động" thì chỉ hiện ngay. `ol-modal` không có hiệu ứng riêng (lớp
 *   `animate-in` của nó không được định nghĩa) nên đặt từ ngoài lên khung `[role=dialog]`.
 * - Tin nhắn soạn sẵn cho phụ huynh/học sinh; "Sao chép tin nhắn" chép bản chữ thường
 *   (`noticeText`) để dán vào Zalo/Messenger. Link bài là GIẢ ĐỊNH từ mã bài mock.
 * - Figma không có chân hộp thoại — ẩn chân mặc định của `ol-modal`.
 */
@Component({
  selector: 'app-extend-success-modal',
  standalone: true,
  imports: [OlButton, OlIcon, OlModal],
  templateUrl: './extend-success-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExtendSuccessModal {
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);
  readonly notice = input<ExtensionNotice | null>(null);

  readonly reminder = NOTICE_REMINDER;
  readonly reminderStudents = NOTICE_REMINDER_STUDENTS;
  readonly intro = computed(() => {
    const n = this.notice();
    return n ? noticeIntro(n) : '';
  });
  readonly dueText = computed(() => {
    const n = this.notice();
    return n ? noticeDueText(n.dueAt) : '';
  });

  /** Hạn trong tin nhắn gia hạn riêng: "17:00 03/11/2026" (Figma `259:1032`). */
  readonly dueShort = computed(() => {
    const n = this.notice();
    return n ? noticeDueShort(n.dueAt) : '';
  });

  async copy(): Promise<void> {
    const n = this.notice();
    if (!n) return;
    try {
      await navigator.clipboard.writeText(noticeText(n));
      this.notify.success('Đã sao chép tin nhắn.');
    } catch {
      this.notify.error('Không sao chép được — hãy chọn và sao chép tin nhắn bằng tay.');
    }
  }
}
