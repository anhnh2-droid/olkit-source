import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlBadge, type BadgeColor } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCard } from '@edmicro/olkit/card'
import { OlEmpty } from '@edmicro/olkit/empty'
import { OlCheckboxRadioForm } from '@edmicro/olkit/forms-checkbox-radio-form'
import { OlCheckboxRadioGroup } from '@edmicro/olkit/forms-checkbox-radio-group';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlIcon } from '@edmicro/olkit-icons';;
import {
  AnswerType,
  type QuestionDetail,
  type TrueFalseStatement,
} from '../../../../shared/models/test.types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const TF_LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];

/** Hai chế độ: đang làm bài / xem kết quả đã nộp. */
export type QuestionViewMode = 'answer' | 'review';

/** Trạng thái một đáp án ở màn kết quả. */
type OptionStatus = 'correct' | 'wrong' | 'plain';

/** Nhãn dạng câu ở màn kết quả — theo ảnh mẫu màn kết quả (image-8). */
const TYPE_LABELS: Partial<Record<AnswerType, string>> = {
  [AnswerType.SingleChoice]: 'Hãy chọn đáp án đúng',
  [AnswerType.TrueFalse]: 'Trong mỗi ý ở câu dưới đây, hãy chọn đúng hoặc sai.',
};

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
 * Trắc nghiệm một đáp án + Đúng/Sai từng ý được hỗ trợ. Dạng khác (tự luận)
 * hiện thông báo và vẫn cho sang câu tiếp.
 *
 * Màn kết quả (`mode="review"`): đáp án khoá (`disabled`), đáp án đúng tô
 * xanh + nhãn "Đáp án đúng", đáp án đã chọn sai tô đỏ + nhãn "Bạn đã chọn",
 * cuối thẻ thêm khối "✦ Giải đáp". Tiêu đề có icon trạng thái ✓/✗/○ +
 * `(Điểm số: x/y)` — điểm đạt được / điểm tối đa của câu; màu theo trạng thái
 * điểm: đủ điểm xanh, 0 điểm đỏ, đúng một phần chữ thường. Câu Đúng/Sai: mỗi ý
 * một dòng với 2 pill Đúng/Sai + ✓/✗; pill đáp án đúng tô xanh nhạt, pill đã
 * chọn sai tô đỏ nhạt để học lại được.
 */
@Component({
  selector: 'app-question-view',
  standalone: true,
  imports: [
    OlCard,
    OlButton,
    OlBadge,
    OlIcon,
    OlEmpty,
    OlCheckboxRadioGroup,
    OlCheckboxRadioForm,
    OlSegmented,
  ],
  templateUrl: './question-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionView {
  readonly question = input.required<QuestionDetail>();
  readonly selectedId = input<string>('');
  readonly flagged = input<boolean>(false);
  readonly mode = input<QuestionViewMode>('answer');
  /** Lề cuộn khi nhảy tới câu — trang kết quả dùng giá trị nhỏ hơn (top bar thấp). */
  readonly scrollMt = input<string>('scroll-mt-40');
  readonly choose = output<string>();
  /** Chọn Đúng/Sai cho một ý — chỉ câu TrueFalse. */
  readonly chooseTrueFalse = output<{ statementId: string; value: boolean }>();
  readonly toggleFlag = output<void>();
  readonly report = output<void>();

  protected readonly letters = LETTERS;
  protected readonly AnswerType = AnswerType;

  /**
   * Tên nhóm radio — riêng từng câu để trình duyệt không gộp đáp án hai câu.
   * Dựng trong `computed()` chứ không viết chuỗi trong template: `check:icons`
   * đọc mọi `[name]="'…'"` như tên icon.
   */
  protected readonly answerGroup = computed(() => `answer-${this.question().stepId}`);

  protected readonly supported = computed(
    () =>
      this.question().typeAnswer === AnswerType.SingleChoice ||
      this.question().typeAnswer === AnswerType.TrueFalse,
  );
  protected readonly isReview = computed(() => this.mode() === 'review');

  protected readonly flagIcon = computed(() =>
    this.flagged() ? 'solar:bookmark-bold' : 'solar:bookmark-linear',
  );
  protected readonly flagIconClass = computed(() =>
    this.flagged() ? 'text-fg-warning' : 'text-heading',
  );

  /** Nhãn dạng câu — chỉ hiện ở màn kết quả. */
  protected readonly typeLabel = computed(() => TYPE_LABELS[this.question().typeAnswer] ?? '');

  /** Đúng / sai / chưa làm — cho icon trạng thái ở tiêu đề (màn kết quả). */
  protected readonly reviewState = computed((): 'correct' | 'wrong' | 'unanswered' => {
    const q = this.question();
    if (q.typeAnswer === AnswerType.TrueFalse) {
      const statements = q.statements ?? [];
      if (!statements.some((s) => s.userAnswer !== null)) return 'unanswered';
      return statements.every((s) => s.userAnswer !== null && s.userAnswer === s.correct)
        ? 'correct'
        : 'wrong';
    }
    if (!this.selectedId()) return 'unanswered';
    return this.selectedId() === q.correctOptionId ? 'correct' : 'wrong';
  });

  /** Icon trạng thái ở tiêu đề (màn kết quả): ✓ xanh / ✗ đỏ / ○ xám. */
  protected readonly statusGlyph = computed(() =>
    this.reviewState() === 'correct' ? '✓' : this.reviewState() === 'wrong' ? '✗' : '○',
  );
  protected readonly statusGlyphClass = computed(() =>
    this.reviewState() === 'correct'
      ? 'text-fg-success'
      : this.reviewState() === 'wrong'
        ? 'text-fg-danger'
        : 'text-body-subtle',
  );

  /** Điểm đạt được / điểm tối đa — "2/2", "1/2", "0/2" (số lẻ giữ 1 chữ số thập phân). */
  protected readonly earnedLabel = computed(() => {
    const q = this.question();
    const fmt = (v: number): string => (Number.isInteger(v) ? `${v}` : v.toFixed(1));
    return `${fmt(q.earnedPoints ?? 0)}/${fmt(q.points)}`;
  });

  /** Màu (Điểm số: x/y) theo trạng thái điểm — đủ điểm xanh, 0 điểm đỏ, đúng một phần chữ thường. */
  protected readonly scoreClass = computed(() => {
    const q = this.question();
    const earned = q.earnedPoints ?? 0;
    if (earned <= 0) return 'text-fg-danger';
    if (earned >= q.points) return 'text-fg-success';
    return 'text-heading';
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

  // ── Câu Đúng/Sai ───────────────────────────────────────────────────────

  /** Hai pill Đúng/Sai — mục đang chọn tô màu vàng (warning) như ảnh mẫu. */
  protected readonly tfOptions: SegmentedOption<string>[] = [
    { value: 'true', label: 'Đúng', color: 'warning' },
    { value: 'false', label: 'Sai', color: 'warning' },
  ];

  protected tfLetter(index: number): string {
    return TF_LETTERS[index] ?? `${index + 1}`;
  }

  protected tfValue(stmt: TrueFalseStatement): string | null {
    return stmt.userAnswer === null ? null : stmt.userAnswer ? 'true' : 'false';
  }

  protected onTfChange(statementId: string, value: string | number | null): void {
    if (value !== 'true' && value !== 'false') return;
    this.chooseTrueFalse.emit({ statementId, value: value === 'true' });
  }

  /** Màu pill ở màn kết quả: đáp án đúng xanh nhạt, pill đã chọn sai đỏ nhạt, còn lại xám. */
  protected pillColor(stmt: TrueFalseStatement, choice: boolean): BadgeColor {
    if (stmt.correct === choice) return 'success';
    if (stmt.userAnswer === choice) return 'danger';
    return 'gray';
  }

  /** Dấu đúng/sai ở cuối dòng ý (màn kết quả) — chưa trả lời thì không có dấu. */
  protected tfMark(stmt: TrueFalseStatement): string {
    if (stmt.userAnswer === null) return '';
    return stmt.userAnswer === stmt.correct ? '✓' : '✗';
  }
  protected tfMarkClass(stmt: TrueFalseStatement): string {
    if (stmt.userAnswer === null) return '';
    return stmt.userAnswer === stmt.correct ? 'text-fg-success' : 'text-fg-danger';
  }
  protected tfMarkLabel(stmt: TrueFalseStatement): string {
    if (stmt.userAnswer === null) return 'Chưa trả lời ý này';
    return stmt.userAnswer === stmt.correct ? 'Ý này đúng' : 'Ý này sai';
  }

  /** Bỏ thẻ HTML để làm nhãn trợ năng. */
  protected plain(html: string): string {
    return html.replace(/<[^>]+>/g, '');
  }
}
