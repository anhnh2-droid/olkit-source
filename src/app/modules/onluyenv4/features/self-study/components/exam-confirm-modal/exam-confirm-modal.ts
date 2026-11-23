import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';

/**
 * Hộp xác nhận chung cho luồng bài kiểm tra — Stitch SC02 (rời bài làm) và
 * SC05 (làm lại): `ol-modal` size sm (448px), tiêu đề + một đoạn mô tả +
 * 2 nút (Hủy/phụ bên trái, Xác nhận/chính bên phải).
 *
 * Dùng chung cho 2 chỗ để khỏi nhân bản modal: `test-player` (rời khi chưa
 * nộp — "Đồng hồ vẫn tiếp tục chạy…") và `test-result-overview` (làm lại —
 * "Kết quả hiện tại … sẽ bị xóa…"). Nút Hủy chỉ đóng; nút xác nhận phát
 * `confirm` (việc đóng để nơi gọi lo, giống `SubmitConfirmModal`).
 */
@Component({
  selector: 'app-exam-confirm-modal',
  standalone: true,
  imports: [OlButton, OlModal],
  templateUrl: './exam-confirm-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamConfirmModal {
  readonly isOpen = model<boolean>(false);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly confirmText = input.required<string>();
  readonly cancelText = input.required<string>();
  readonly confirm = output<void>();
}
