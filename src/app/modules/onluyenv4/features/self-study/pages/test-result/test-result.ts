import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_alt_arrow_left_linear } from '@edmicro/olkit-icons/solar';
import { NotifyService } from '../../../../core/services/notify.service';
import {
  AnswerType,
  type QuestionDetail,
  type ReviewCellStatus,
  type TestResult as TestResultData,
} from '../../../../shared/models/test.types';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { QuestionView } from '../../components/question-view/question-view';
import {
  ReportDraft,
  ReportQuestionModal,
} from '../test-player/report-question-modal/report-question-modal';
import { sectionDisplay } from '../../../../shared/utils/section-label';
import { TestSessionStore } from '../../../../core/services/test-session.store';

/** Bộ lọc câu ở màn chi tiết (Stitch SC06, Q14) — khôi phục 2026-11-26 theo yêu cầu user. */
export type ReviewFilter = 'all' | 'correct' | 'wrong' | 'unanswered' | 'flagged';

/**
 * Xem kết quả chi tiết — `/onluyenv4/self-study/tests/:testId/result/detail`.
 * Tài liệu: `docs/pages/self-study-tests.md`, spec `docs/pages/exam-stitch-spec.md`.
 *
 * Chỉ danh sách câu hỏi (user chốt 2026-12-04: BỎ sidebar + thẻ tóm tắt
 * mobile — không còn Điểm tổng, số câu đúng/sai/bỏ qua tổng, Thời gian,
 * Tốc độ, Độ chính xác, lưới ô câu theo phần): top bar sáng (Quay lại
 * + tên đề) + chip lọc dính dưới top bar + tiêu đề phần + từng câu có
 * điểm x/y, trạng thái đúng/sai, lời giải.
 * Hàng lọc câu (chip lọc Q14) khôi phục 2026-11-26 theo yêu cầu user
 * (đã bỏ 2026-11-25, user đổi ý) — nhãn "Bỏ qua" thay "Chưa làm".
 * Đề 1 phần (2026-11-26, user chốt): màn chi tiết ẩn tên phần — pill
 * nhãn phần ở cột nội dung; caption hướng dẫn giữ lại.
 *
 * Kết quả đọc từ snapshot `TestSessionStore.result()` — chỉ có khi vừa nộp
 * trong phiên này. Vào thẳng link hoặc tải lại trang thì snapshot mất, màn
 * báo rõ "Chưa có kết quả" thay vì vẽ số liệu rỗng.
 */
@Component({
  selector: 'app-test-result',
  standalone: true,
  imports: [PageState, OlIcon, QuestionView, ReportQuestionModal],
  providers: [provideOlIcons({ solar_alt_arrow_left_linear })],
  templateUrl: './test-result.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResult {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);
  private readonly testId = inject(ActivatedRoute).snapshot.paramMap.get('testId') ?? '';

  /** `null` = chưa nộp trong phiên này. */
  readonly result = signal<TestResultData | null>(null);

  /** Bộ lọc câu đang chọn (Stitch SC06, Q14). */
  readonly filter = signal<ReviewFilter>('all');

  /** Câu đang mở hộp Báo lỗi (`null` = không mở). */
  readonly reportTarget = signal<QuestionDetail | null>(null);
  readonly reportOpen = signal<boolean>(false);

  /** "Đã lưu" = câu đã đánh dấu (flag) lúc làm bài — cho `question-view` + chip lọc. */
  protected readonly flaggedByStep = computed(() => {
    const r = this.result();
    return new Set(r?.flaggedStepIds ?? []);
  });

  /** Số lượng từng loại cho chip lọc (Stitch SC06, Q14). */
  protected readonly filterCounts = computed(() => {
    const r = this.result();
    if (!r) return { all: 0, correct: 0, wrong: 0, unanswered: 0, flagged: 0 };
    const flagged = this.flaggedByStep();
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    for (const q of r.questions) {
      const s = this.reviewStatus(q);
      if (s === 'correct') correct++;
      else if (s === 'wrong') wrong++;
      else unanswered++;
    }
    return { all: r.total, correct, wrong, unanswered, flagged: flagged.size };
  });

  /** Câu đang hiện sau khi lọc — tiêu đề phần trong danh sách này. */
  protected readonly visibleQuestions = computed(() => {
    const r = this.result();
    if (!r) return [];
    const f = this.filter();
    if (f === 'all') return r.questions;
    const flagged = this.flaggedByStep();
    return r.questions.filter((q) => {
      if (f === 'flagged') return flagged.has(q.stepId);
      return this.reviewStatus(q) === f;
    });
  });

  constructor() {
    const result = this.store.result(this.testId);
    this.result.set(result);
  }

  /** Quay lại: về màn kết quả tổng quan. */
  exit(): void {
    void this.router.navigate(['/onluyenv4/self-study/tests', this.testId, 'result']);
  }

  /** Đổi bộ lọc câu (Stitch SC06, Q14). */
  setFilter(f: ReviewFilter): void {
    this.filter.set(f);
  }

  openReport(question: QuestionDetail): void {
    this.reportTarget.set(question);
    this.reportOpen.set(true);
  }

  sendReport(draft: ReportDraft): void {
    const q = this.reportTarget();
    if (!q) return;
    this.store.report({ ...draft, stepId: q.stepId, numberQuestion: q.numberQuestion });
    this.reportTarget.set(null);
    this.reportOpen.set(false);
    this.notify.success('Đã gửi báo lỗi. Cảm ơn bạn!');
  }

  /**
   * Đề chỉ có 1 phần (2026-11-26, user chốt): màn chi tiết ẩn tên phần —
   * pill nhãn phần ở cột nội dung.
   * Tính từ số section trong kết quả, không hard-code theo testId.
   */
  protected readonly singleSection = computed(() => (this.result()?.sections.length ?? 0) === 1);

  /** Câu đầu tiên của một phần trong danh sách ĐANG HIỆN — vẽ tiêu đề phần trước nó (Stitch SC06). */
  isSectionStart(q: QuestionDetail): boolean {
    const list = this.visibleQuestions();
    const i = list.findIndex((d) => d.stepId === q.stepId);
    return i === 0 || list[i - 1].sectionId !== q.sectionId;
  }

  /** Nhãn + gợi ý của phần chứa câu (Stitch SC06). */
  sectionLabel(q: QuestionDetail): { label: string; hint: string } {
    const r = this.result();
    const hasTrueFalse = (r?.questions ?? []).some(
      (d) => d.sectionId === q.sectionId && d.typeAnswer === AnswerType.TrueFalse,
    );
    return sectionDisplay(q.sectionName, hasTrueFalse);
  }

  /** Trạng thái một câu ở màn kết quả — MCQ: chọn đúng đáp án; Đúng/Sai: đúng hết các ý. */
  private reviewStatus(q: QuestionDetail): ReviewCellStatus {
    if (q.typeAnswer === AnswerType.TrueFalse) {
      const statements = q.statements ?? [];
      if (!statements.some((s) => s.userAnswer !== null)) return 'unanswered';
      return statements.every((s) => s.userAnswer !== null && s.userAnswer === s.correct)
        ? 'correct'
        : 'wrong';
    }
    if (!q.userOptionId.length) return 'unanswered';
    return q.userOptionId[0] === q.correctOptionId ? 'correct' : 'wrong';
  }
}
