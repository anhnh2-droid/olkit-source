import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlCard } from '@edmicro/olkit/card'
import { OlEmpty } from '@edmicro/olkit/empty'
import { OlCheckboxRadioForm } from '@edmicro/olkit/forms-checkbox-radio-form'
import { OlCheckboxRadioGroup } from '@edmicro/olkit/forms-checkbox-radio-group';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_bookmark_bold,
  solar_bookmark_linear,
  solar_check_circle_bold,
  solar_check_circle_linear,
  solar_close_circle_bold,
  solar_close_circle_linear,
  solar_flag_linear,
  solar_info_circle_linear,
  solar_minus_circle_bold,
  solar_minus_circle_linear,
  solar_refresh_circle_linear,
} from '@edmicro/olkit-icons/solar';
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

/** Trạng thái lưu đáp án của câu — Stitch SC02 Q7. */
export type SaveState = 'none' | 'saving' | 'saved';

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
 * Màn làm bài (Stitch SC02): header thẻ có trạng thái lưu "Đã lưu/Đang lưu…",
 * nút text "Báo lỗi", nút bookmark dạng pill; đáp án đã chọn tô viền brand +
 * nền brand-50; câu Đúng/Sai chưa chọn đủ ý thì nhắc "Còn N ý chưa chọn".
 *
 * Màn kết quả (`mode="review"`, Stitch SC06): tiêu đề có icon trạng thái
 * (bold 20px) + `(Điểm số: x/y)` — điểm đạt được / điểm tối đa của câu; màu
 * theo trạng thái điểm: đủ điểm xanh, 0 điểm đỏ, đúng một phần chữ thường.
 * Đáp án đúng tô xanh + nhãn "Đáp án đúng", đáp án đã chọn sai tô đỏ + nhãn
 * "Bạn đã chọn", cuối thẻ thêm khối "Giải đáp". Câu Đúng/Sai: mỗi ý một dòng
 * với 2 pill Đúng/Sai + icon trạng thái; pill đáp án đúng tô xanh nhạt, pill
 * đã chọn sai tô đỏ nhạt, đáp án đúng khi chưa chọn thì viền 2px success.
 */
@Component({
  selector: 'app-question-view',
  standalone: true,
  imports: [
    OlCard,
    OlIcon,
    OlEmpty,
    OlCheckboxRadioGroup,
    OlCheckboxRadioForm,
    OlSegmented,
  ],
  providers: [
    // Icon dùng trong thẻ câu — provide tường minh (không dựa vào lazy-load
    // của OlIconService, chỉ là fallback cho localhost dev & docs).
    provideOlIcons({
      solar_bookmark_bold,
      solar_bookmark_linear,
      solar_check_circle_bold,
      solar_check_circle_linear,
      solar_close_circle_bold,
      solar_close_circle_linear,
      solar_flag_linear,
      solar_info_circle_linear,
      solar_minus_circle_bold,
      solar_minus_circle_linear,
      solar_refresh_circle_linear,
    }),
  ],
  templateUrl: './question-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionView {
  readonly question = input.required<QuestionDetail>();
  readonly selectedId = input<string>('');
  readonly flagged = input<boolean>(false);
  readonly mode = input<QuestionViewMode>('answer');
  /** Trạng thái lưu đáp án — chỉ có ý nghĩa ở chế độ làm bài (Stitch Q7). */
  readonly saveState = input<SaveState>('none');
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
  protected readonly flagIconClass = computed(() => (this.flagged() ? 'text-fg-warning' : ''));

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

  /** Icon trạng thái ở tiêu đề (màn kết quả): bold 20px — Stitch SC06. */
  protected readonly statusIcon = computed(() =>
    this.reviewState() === 'correct'
      ? 'solar:check-circle-bold'
      : this.reviewState() === 'wrong'
        ? 'solar:close-circle-bold'
        : 'solar:minus-circle-bold',
  );
  protected readonly statusIconClass = computed(() =>
    this.reviewState() === 'correct'
      ? 'shrink-0 text-fg-success'
      : this.reviewState() === 'wrong'
        ? 'shrink-0 text-fg-danger'
        : 'shrink-0 text-body-subtle',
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

  /**
   * Nền tô theo trạng thái đáp án — Stitch SC02 (làm bài: đáp án đã chọn
   * viền brand + nền brand-50 + chữ brand-900) và SC06 (kết quả: hàng đúng
   * viền success + nền success-soft, hàng sai đã chọn viền danger + nền
   * danger-soft). Đáp án thường giữ đệm cho thẳng hàng.
   */
  protected optionRowClass(optionId: string): string {
    if (this.isReview()) {
      const status = this.optionStatus(optionId);
      const base = 'flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2';
      if (status === 'correct') return `${base} border-success-subtle bg-success-soft`;
      if (status === 'wrong') return `${base} border-danger-subtle bg-danger-soft`;
      return `${base} border-default`;
    }
    if (optionId === this.selectedId())
      return 'rounded-md border border-brand bg-brand-softer px-3 py-2';
    return 'rounded-md border border-default px-3 py-2';
  }

  /** Màu chữ đáp án — đã chọn (làm bài) thì chữ brand-900 đậm, còn lại chữ thường. */
  protected optionTextClass(optionId: string): string {
    return optionId === this.selectedId() && !this.isReview()
      ? 'text-fg-brand-strong'
      : 'text-heading';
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

  /** Số ý chưa chọn — dòng nhắc "Còn N ý chưa chọn" (Stitch SC02 Q6). */
  protected readonly unansweredTfCount = computed(() =>
    (this.question().statements ?? []).filter((s) => s.userAnswer === null).length,
  );

  /**
   * Pill Đúng/Sai ở màn kết quả — span trần h-8 px-3 (Stitch SC06), không dùng
   * `ol-badge` (thư viện không có cỡ h-8/px-3 và viền 2px cho đáp án đúng
   * khi chưa chọn). Chọn đúng: nền success-soft; chọn sai: nền danger-soft;
   * đáp án đúng khi chưa chọn: viền 2px success; còn lại: nền trắng viền xám.
   */
  protected tfPillClass(stmt: TrueFalseStatement, choice: boolean): string {
    const base = 'inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium';
    if (stmt.userAnswer === choice) {
      return stmt.userAnswer === stmt.correct
        ? `${base} border-success-subtle bg-success-soft text-fg-success-strong`
        : `${base} border-danger-subtle bg-danger-soft text-fg-danger-strong`;
    }
    if (stmt.correct === choice) {
      return `${base} border-2 border-success bg-neutral-primary text-fg-success`;
    }
    return `${base} border-default bg-neutral-primary text-body-subtle`;
  }

  /** Icon trạng thái cuối dòng ý (màn kết quả) — linear 20px. */
  protected tfStatusIcon(stmt: TrueFalseStatement): string {
    if (stmt.userAnswer === null) return 'solar:minus-circle-linear';
    return stmt.userAnswer === stmt.correct
      ? 'solar:check-circle-linear'
      : 'solar:close-circle-linear';
  }
  protected tfStatusIconClass(stmt: TrueFalseStatement): string {
    if (stmt.userAnswer === null) return 'shrink-0 text-body-subtle';
    return stmt.userAnswer === stmt.correct
      ? 'shrink-0 text-fg-success'
      : 'shrink-0 text-fg-danger';
  }
  protected tfStatusLabel(stmt: TrueFalseStatement): string {
    if (stmt.userAnswer === null) return 'Chưa trả lời ý này';
    return stmt.userAnswer === stmt.correct ? 'Ý này đúng' : 'Ý này sai';
  }

  /** Bỏ thẻ HTML để làm nhãn trợ năng. */
  protected plain(html: string): string {
    return html.replace(/<[^>]+>/g, '');
  }
}
