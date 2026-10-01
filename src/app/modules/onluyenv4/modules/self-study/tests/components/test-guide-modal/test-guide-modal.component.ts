import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { OlButton, OlIconShape, OlModal } from '@edmicro/olkit';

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
  template: `
    <ol-modal [(isOpen)]="isOpen" title="Hướng dẫn làm bài kiểm tra" size="base">
      <div class="@container">
        <div class="flex gap-6">
          <ol class="flex min-w-0 flex-1 flex-col gap-3">
            @for (rule of rules; track $index) {
              <li class="flex gap-2 text-sm text-body">
                <span class="shrink-0 font-bold text-fg-brand">#{{ $index + 1 }}:</span>
                <span>{{ rule }}</span>
              </li>
            }
          </ol>
          <div class="hidden shrink-0 items-center @[480px]:flex">
            <ol-icon-shape icon="solar:medal-star-bold" type="square" color="yellow" size="2xl" />
          </div>
        </div>
        @if (testTitle()) {
          <p class="mt-4 border-t border-default pt-3 text-sm text-body-subtle">
            Đề: <span class="font-semibold text-heading">{{ testTitle() }}</span>
          </p>
        }
      </div>

      <div footer>
        <ol-button color="secondary" (btnClick)="isOpen.set(false)">Thoát</ol-button>
        <ol-button color="brand" (btnClick)="start.emit()">Bắt đầu</ol-button>
      </div>
    </ol-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestGuideModalComponent {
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
