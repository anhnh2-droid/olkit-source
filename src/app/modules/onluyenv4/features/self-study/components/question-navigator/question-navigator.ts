import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton, type ButtonColor } from '@edmicro/olkit/button'
import {
  type ReviewCell,
  type SidebarQuestion,
  StepStatus,
} from '../../../../shared/models/test.types';

interface Cell {
  stepId: string;
  number: number;
  color: ButtonColor;
  outline: boolean;
  label: string;
}

const ANSWERED = new Set([StepStatus.Doing, StepStatus.DoingAndReviewLater]);
const FLAGGED = new Set([StepStatus.ReviewLater, StepStatus.DoingAndReviewLater]);

/**
 * Vòng tròn số câu — dải cố định dưới cùng màn thi, theo ảnh trang thi.
 *
 * olkit KHÔNG có component lưới số câu; mỗi ô là một `ol-button` dạng tròn
 * (`pill` + cỡ cố định 36px): chưa làm `light` · đã làm `brand` viền ·
 * đánh dấu `warning`. Màn kết quả (`mode="review"`): đúng `success` đặc ·
 * sai `danger` đặc · chưa làm `light`.
 *
 * Trước đây component này còn hai dạng `panel` (cột trái) và `strip` (dải
 * trên câu hỏi) — bỏ cùng kiểu một-câu-một-trang ngày 2026-11-16, chỉ còn
 * dải dưới cùng này.
 */
@Component({
  selector: 'app-question-navigator',
  standalone: true,
  imports: [OlButton],
  templateUrl: './question-navigator.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed inset-x-0 bottom-0 z-40 block border-t border-default bg-neutral-primary',
  },
})
export class QuestionNavigator {
  readonly questions = input<SidebarQuestion[]>([]);
  readonly mode = input<'attempt' | 'review'>('attempt');
  /** Trạng thái từng câu ở màn kết quả (chỉ `review`). */
  readonly review = input<ReviewCell[]>([]);
  readonly select = output<string>();

  protected readonly cells = computed<Cell[]>(() => {
    if (this.mode() === 'review') {
      return this.review().map((cell, index) => ({
        stepId: cell.stepId,
        number: index + 1,
        color: cell.status === 'correct' ? 'success' : cell.status === 'wrong' ? 'danger' : 'light',
        outline: false,
        label: `Câu ${index + 1}, ${
          cell.status === 'correct' ? 'đúng' : cell.status === 'wrong' ? 'sai' : 'chưa làm'
        }`,
      }));
    }
    return this.questions().map((q) => {
      const answered = ANSWERED.has(q.status);
      const flagged = FLAGGED.has(q.status);
      const state = [answered ? 'đã làm' : 'chưa làm', flagged ? 'đánh dấu' : ''].filter(Boolean);
      return {
        stepId: q.stepId,
        number: q.index + 1,
        color: flagged ? 'warning' : answered ? 'brand' : 'light',
        outline: answered && !flagged,
        label: `Câu ${q.index + 1}, ${state.join(', ')}`,
      };
    });
  });
}
