import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import { OlIconShape } from '@edmicro/olkit-icons';;

/**
 * "Hướng dẫn làm bài kiểm tra" — Figma `452:22029`. Hiện trước khi bắt đầu một
 * đề CHƯA làm; đề đang làm thì vào thẳng.
 *
 * Luật #5 (2/3 thời gian) được áp thật ở màn làm bài — nút Nộp khoá tới lúc đó.
 *
 * LỆCH FIGMA: ô minh hoạ Figma nền gradient vàng; `ol-icon-shape` nền phẳng.
 */
@Component({
  selector: 'app-test-guide-modal',
  standalone: true,
  imports: [OlModal, OlButton, OlIconShape],
  templateUrl: './test-guide-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestGuideModal {
  readonly isOpen = model<boolean>(false);
  readonly testTitle = input<string>('');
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
