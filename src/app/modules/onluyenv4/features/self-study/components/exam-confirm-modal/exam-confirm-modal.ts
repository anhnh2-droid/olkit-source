import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';

/**
 * Hộp xác nhận chung của khu `self-study` — Stitch SC02 (rời bài làm) và SC05
 * (làm lại): `ol-modal` size sm (448px), tiêu đề + một đoạn mô tả + 2 nút
 * (Hủy/phụ bên trái, Xác nhận/chính bên phải).
 *
 * Dùng chung cho 3 chỗ để khỏi nhân bản modal: `test-player` (rời khi chưa
 * nộp — "Đồng hồ vẫn tiếp tục chạy…"), `test-result-overview` (làm lại —
 * "Kết quả hiện tại … sẽ bị xóa…") và `course-detail` (rời mục đang xem dở —
 * người dùng chốt 2026-12-08 lấy ĐÚNG kiểu hộp này). Nút Hủy chỉ đóng; nút
 * xác nhận phát `confirm` (việc đóng để nơi gọi lo, giống `SubmitConfirmModal`).
 *
 * Tên mang chữ "exam" vì nó sinh ra cho luồng bài kiểm tra. Giữ nguyên tên:
 * đổi tên phải sửa 3 màn + spec của chúng mà người học không thấy khác gì.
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
