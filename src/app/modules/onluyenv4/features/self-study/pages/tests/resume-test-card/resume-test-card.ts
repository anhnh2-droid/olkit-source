import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlIcon, OlIconShape } from '@edmicro/olkit-icons';
import type { ResumeTest } from '../../../../../shared/models/test.types';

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
  templateUrl: './resume-test-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeTestCard {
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
