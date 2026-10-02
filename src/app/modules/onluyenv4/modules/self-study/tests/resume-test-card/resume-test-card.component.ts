import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, OlCard, OlIcon, OlIconShape, OlProgress } from '@edmicro/olkit';
import type { ResumeTest } from '../../../../common/models/test.types';

/**
 * Thẻ "Đề đang làm" ở hero — Figma `458:35094`.
 *
 * Chỉ phát `resume`; trang quyết định đi đâu (vào thẳng màn làm bài, không qua
 * modal hướng dẫn — học sinh đã đọc lúc bắt đầu).
 */
@Component({
  selector: 'app-resume-test-card',
  standalone: true,
  imports: [OlCard, OlIconShape, OlProgress, OlButton, OlIcon],
  templateUrl: './resume-test-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeTestCardComponent {
  readonly test = input.required<ResumeTest>();
  readonly resume = output<void>();

  protected readonly percent = computed(() => {
    const { answered, total } = this.test();
    return total ? Math.round((answered / total) * 100) : 0;
  });

  protected readonly progressLabel = computed(
    () => `${this.test().answered}/${this.test().total} câu`,
  );
}
