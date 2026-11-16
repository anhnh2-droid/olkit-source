import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card'
import { OlEmpty } from '@edmicro/olkit/empty'
import { OlCheckboxRadioForm } from '@edmicro/olkit/forms-checkbox-radio-form'
import { OlCheckboxRadioGroup } from '@edmicro/olkit/forms-checkbox-radio-group';
import { OlIcon } from '@edmicro/olkit-icons';;
import { AnswerType, QuestionDetail } from '../../../../shared/models/test.types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Hai chế độ: đang làm bài / xem kết quả đã nộp. */
export type QuestionViewMode = 'answer' | 'review';

/** Trạng thái một đáp án ở màn kết quả. */
type OptionStatus = 'correct' | 'wrong' | 'plain';

/**
 * Một câu hỏi — Figma `431:3815`, đáp án `448:3417` / `448:3422`.
 *
 * Đáp án là `ol-checkbox-radio-form` dạng `bare` (trần, không thẻ) với ô tròn
 * `radio` — theo ảnh trang thi: ○ A. … Bàn phím đi được bằng Tab, trình đọc
 * màn hình đọc "chọn 1 trong 4". Chữ cái A–D đặt ở slot `lead`, dạng chữ
 * thường ("A.") chứ không phải ô tròn — ô tròn đã nói "đang chọn" rồi.
 *
 * Đề và đáp án là HTML từ API (`<sub>`, `<sup>`, ảnh) → `[innerHTML]`; Angular
 * tự lọc thẻ nguy hiểm.
 *
 * Chỉ hỗ trợ trắc nghiệm một đáp án (người dùng chốt 2026-09-30). Dạng khác
 * hiện thông báo và vẫn cho sang câu tiếp.
 *
 * Màn kết quả (`mode="review"`): đáp án khoá (`disabled`), đáp án đúng tô
 * xanh + nhãn "Đáp án đúng", đáp án đã chọn sai tô đỏ + nhãn "Bạn đã chọn",
 * cuối thẻ thêm khối "Lời giải". Tiêu đề thêm trạng thái Đúng/Sai/Chưa làm.
 */
@Component({
  selector: 'app-question-view',
  standalone: true,
  imports: [OlCard, OlButton, OlBadge, OlIcon, OlEmpty, OlCheckboxRadioGroup, OlCheckboxRadioForm],
  templateUrl: './question-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionView {
  readonly question = input.required<QuestionDetail>();
  readonly selectedId = input<string>('');
  readonly flagged = input<boolean>(false);
  readonly mode = input<QuestionViewMode>('answer');
  readonly choose = output<string>();
  readonly toggleFlag = output<void>();
  readonly report = output<void>();

  protected readonly letters = LETTERS;

  /**
   * Tên nhóm radio — riêng từng câu để trình duyệt không gộp đáp án hai câu.
   * Dựng trong `computed()` chứ không viết chuỗi trong template: `check:icons`
   * đọc mọi `[name]="'…'"` như tên icon.
   */
  protected readonly answerGroup = computed(() => `answer-${this.question().stepId}`);

  protected readonly supported = computed(
    () => this.question().typeAnswer === AnswerType.SingleChoice,
  );
  protected readonly isReview = computed(() => this.mode() === 'review');

  protected readonly flagIcon = computed(() =>
    this.flagged() ? 'solar:bookmark-bold' : 'solar:bookmark-linear',
  );
  protected readonly flagIconClass = computed(() =>
    this.flagged() ? 'text-fg-warning' : 'text-heading',
  );

  /** Đúng / sai / chưa làm — cho nhãn ở tiêu đề (màn kết quả). */
  protected readonly reviewState = computed((): 'correct' | 'wrong' | 'unanswered' => {
    const q = this.question();
    if (!this.selectedId()) return 'unanswered';
    return this.selectedId() === q.correctOptionId ? 'correct' : 'wrong';
  });

  /** Trạng thái từng đáp án ở màn kết quả. */
  protected optionStatus(optionId: string): OptionStatus {
    const q = this.question();
    if (!this.isReview() || !q.correctOptionId) return 'plain';
    if (optionId === q.correctOptionId) return 'correct';
    if (optionId === this.selectedId()) return 'wrong';
    return 'plain';
  }

  /** Nền tô theo trạng thái đáp án — đáp án thường giữ đệm cho thẳng hàng. */
  protected optionRowClass(optionId: string): string {
    const status = this.optionStatus(optionId);
    if (status === 'correct') return 'rounded-md bg-success-soft px-2 py-1';
    if (status === 'wrong') return 'rounded-md bg-danger-soft px-2 py-1';
    return 'px-2 py-1';
  }

  /** Bỏ thẻ HTML để làm nhãn trợ năng. */
  protected plain(html: string): string {
    return html.replace(/<[^>]+>/g, '');
  }
}
