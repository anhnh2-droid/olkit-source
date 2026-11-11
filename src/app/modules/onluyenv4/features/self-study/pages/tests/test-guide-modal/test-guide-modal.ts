import { ChangeDetectionStrategy, Component, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlModal } from '@edmicro/olkit/modal';

/**
 * "Hướng dẫn làm bài kiểm tra" — thiết kế lại theo ảnh user gửi 2026-11-04:
 * 5 luật bên trái, mascot cú bên phải, nút Thoát / Bắt đầu. Hiện trước khi
 * bắt đầu một đề CHƯA làm; đề đang làm thì vào thẳng.
 *
 * Mascot: `src/assets/images/onluyenv4/guide-mascot.svg` (file user gửi
 * 2026-11-04, khác `mascot-owl.svg` của home hero và `test-hero-mascot.svg`).
 * Ảnh mẫu không có dòng tên đề nên modal không còn nhận `testTitle`.
 *
 * Luật #5 (2/3 thời gian) được áp thật ở màn làm bài — nút Nộp khoá tới lúc đó.
 */
@Component({
  selector: 'app-test-guide-modal',
  standalone: true,
  imports: [OlModal, OlButton],
  templateUrl: './test-guide-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestGuideModal {
  readonly isOpen = model<boolean>(false);
  readonly start = output<void>();

  /** Nguyên văn Figma `452:22031`. */
  protected readonly rules = [
    'Thời gian làm bài kiểm tra sẽ được đếm lùi dần cho đến khi kết thúc.',
    'Hãy bỏ qua câu hỏi khó, bạn vẫn có thể quay lại làm tiếp khi còn thời gian.',
    'Hãy đánh dấu xem lại sau vào câu hỏi nếu bạn chưa chắc chắn về đáp án.',
    'Bài làm sẽ kết thúc khi hết thời gian hoặc bạn chọn nộp bài.',
    'Đối với bài kiểm tra, bạn chỉ có thể nộp bài khi đã trôi qua 2/3 thời gian.',
  ];
}
