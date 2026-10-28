import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card'
import { OlEmpty } from '@edmicro/olkit/empty'
import { OlCheckboxRadioForm } from '@edmicro/olkit/forms-checkbox-radio-form'
import { OlCheckboxRadioGroup } from '@edmicro/olkit/forms-checkbox-radio-group';
import { OlIcon } from '@edmicro/olkit-icons';;
import { AnswerType, QuestionDetail } from '../../../../../shared/models/test.types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Một câu hỏi — Figma `431:3815`, đáp án `448:3417` / `448:3422`.
 *
 * Đáp án là `ol-checkbox-radio-form` dạng thẻ trong một `radiogroup`: bàn phím
 * đi được bằng Tab, trình đọc màn hình đọc "chọn 1 trong 4". Chữ cái A–D đặt
 * ở slot `lead`.
 *
 * Đề và đáp án là HTML từ API (`<sub>`, `<sup>`, ảnh) → `[innerHTML]`; Angular
 * tự lọc thẻ nguy hiểm.
 *
 * Chỉ hỗ trợ trắc nghiệm một đáp án (người dùng chốt 2026-09-30). Dạng khác
 * hiện thông báo và vẫn cho sang câu tiếp.
 *
 * LỆCH FIGMA: đáp án đang chọn là nền `brand-softer` của olkit; Figma thêm viền
 * navy 1,5px.
 */
@Component({
  selector: 'app-question-view',
  standalone: true,
  imports: [OlCard, OlButton, OlIcon, OlEmpty, OlCheckboxRadioGroup, OlCheckboxRadioForm],
  templateUrl: './question-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionView {
  readonly question = input.required<QuestionDetail>();
  readonly selectedId = input<string>('');
  readonly flagged = input<boolean>(false);
  readonly choose = output<string>();
  readonly toggleFlag = output<void>();
  readonly report = output<void>();
  readonly prev = output<void>();
  readonly next = output<void>();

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
  protected readonly isFirst = computed(() => this.question().stepIndex === 0);
  protected readonly isLast = computed(() => this.question().stepNextId === this.question().stepId);
  protected readonly flagIcon = computed(() =>
    this.flagged() ? 'solar:bookmark-bold' : 'solar:bookmark-linear',
  );
  protected readonly flagIconClass = computed(() =>
    this.flagged() ? 'text-fg-warning' : 'text-heading',
  );

  /** Ô chữ cái: đặc brand khi chọn, xám nhạt khi chưa — một chuỗi, không trộn `[class.x]`. */
  protected letterClass(optionId: string): string {
    const base = 'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold';
    return optionId === this.selectedId()
      ? `${base} bg-brand text-fg-white`
      : `${base} bg-neutral-tertiary text-body`;
  }

  /** Bỏ thẻ HTML để làm nhãn trợ năng. */
  protected plain(html: string): string {
    return html.replace(/<[^>]+>/g, '');
  }
}
