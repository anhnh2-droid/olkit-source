import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { OlButton, OlModal } from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import type { AssessmentTaskRef } from '../../../../../shared/models/assessment.types';
import { NotifyService } from '../../../../../core/services/notify.service';
import { ASSESSMENT_ICON_NAMES } from '../../../../../shared/models/assessment.icons';
import { shareMessage, shareMessageText } from '../../../../../shared/utils/assessment-format';

/**
 * Popup "Giao bài thành công" — Figma `755:10179`, mở từ nút Zalo trên thẻ và
 * mục "Chia sẻ qua Zalo" của menu Tác vụ.
 *
 * Hiện tin nhắn gửi phụ huynh (lớp, tên bài, thời hạn, link). "Copy" chép cả
 * tin vào bộ nhớ tạm để dán vào nhóm Zalo lớp — chưa có API gửi Zalo thật.
 */
@Component({
  selector: 'app-share-modal',
  standalone: true,
  imports: [OlButton, OlIcon, OlModal],
  templateUrl: './share-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShareModal {
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);
  readonly target = input<AssessmentTaskRef | null>(null);

  readonly copyIcon = ASSESSMENT_ICON_NAMES['file-copy'];

  readonly message = computed(() => {
    const t = this.target();
    return t ? shareMessage(t.klass, t.task) : null;
  });

  async copy(): Promise<void> {
    const m = this.message();
    if (!m) return;
    try {
      await navigator.clipboard.writeText(shareMessageText(m));
      this.notify.success('Đã sao chép tin nhắn — dán vào nhóm Zalo của lớp.');
    } catch {
      this.notify.error('Không sao chép được. Hãy chọn nội dung và sao chép bằng tay.');
    }
  }
}
