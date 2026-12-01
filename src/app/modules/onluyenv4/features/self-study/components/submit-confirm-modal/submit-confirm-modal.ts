import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_check_circle_linear,
  solar_document_text_linear,
  solar_minus_circle_linear,
} from '@edmicro/olkit-icons/solar';
import type { TestSummary } from '../../../../shared/models/test.types';

/**
 * Xác nhận nộp bài khi chưa hết giờ — chỉ hiện khi bấm "Nộp bài" ở header
 * (hết giờ thì tự nộp, không hỏi — SC04).
 *
 * Stitch SC03: tiêu đề "Bạn muốn nộp bài ngay?" + mascot
 * `src/assets/images/onluyenv4/submit-mascot.svg` (file user gửi,
 * chim xanh + nốt nhạc) + câu phụ + 3 hàng số liệu (nhãn "đã làm/chưa làm"
 * theo Stitch, icon linear 20px) + 2 nút, dùng `ol-modal` size base (672px).
 */
@Component({
  selector: 'app-submit-confirm-modal',
  standalone: true,
  imports: [OlButton, OlModal, OlIcon],
  providers: [
    provideOlIcons({
      solar_check_circle_linear,
      solar_document_text_linear,
      solar_minus_circle_linear,
    }),
  ],
  templateUrl: './submit-confirm-modal.html',
  styleUrl: './submit-confirm-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubmitConfirmModal {
  readonly isOpen = model<boolean>(false);
  readonly summary = input<TestSummary | null>(null);
  readonly confirm = output<void>();
}
