import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_check_circle_bold,
  solar_document_text_bold_duotone,
  solar_minus_circle_bold,
} from '@edmicro/olkit-icons/solar';
import type { TestSummary } from '../../../../shared/models/test.types';

/**
 * Xác nhận nộp bài khi chưa hết giờ — chỉ hiện khi bấm "Nộp bài" ở header
 * (hết giờ thì tự nộp, không hỏi — SC04).
 *
 * Chỉ lấy TEXT + BUTTON từ ảnh mẫu user gửi 2026-11-20, KHÔNG lấy thiết kế
 * ảnh (không thanh header navy "Xác nhận nộp bài"): tiêu đề + câu phụ +
 * 3 hàng số liệu + 2 nút, dùng `ol-modal` size base. Mascot:
 * `src/assets/images/onluyenv4/submit-mascot.svg` (file user gửi,
 * chim xanh + nốt nhạc).
 */
@Component({
  selector: 'app-submit-confirm-modal',
  standalone: true,
  imports: [OlButton, OlModal, OlIcon],
  providers: [
    provideOlIcons({
      solar_check_circle_bold,
      solar_document_text_bold_duotone,
      solar_minus_circle_bold,
    }),
  ],
  templateUrl: './submit-confirm-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubmitConfirmModal {
  readonly isOpen = model<boolean>(false);
  readonly summary = input<TestSummary | null>(null);
  readonly confirm = output<void>();
}
