import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon } from '@edmicro/olkit-icons';
import { NotifyService } from '../../../../core/services/notify.service';
import {
  AnswerType,
  type QuestionDetail,
  type ReviewCell,
  type ReviewCellStatus,
  type TestResult as TestResultData,
} from '../../../../shared/models/test.types';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { QuestionView } from '../../components/question-view/question-view';
import {
  ResultSidebar,
  type PrintKind,
  type ResultSidebarModel,
} from '../../components/result-sidebar/result-sidebar';
import { QuestionNavigator } from '../../components/question-navigator/question-navigator';
import { TestSessionStore } from '../../../../core/services/test-session.store';

/**
 * Xem kết quả v2 — `/onluyenv4/self-study/tests/:testId/result/detail`.
 * Tài liệu: `docs/pages/self-study-tests.md`, spec `docs/pages/exam-result-v2-spec.md`.
 *
 * Layout theo ảnh mẫu (image-8): top bar sáng (Quay lại + tên đề) + sidebar
 * trái (điểm /10, điểm theo phần, thống kê, lưới câu hỏi theo phần, legend,
 * link in) + cột chi tiết (từng câu có điểm x/y, trạng thái đúng/sai, lời giải).
 * Bỏ layout v1 (header navy + footer vòng tròn + watermark) — player giữ nguyên.
 *
 * Kết quả đọc từ snapshot `TestSessionStore.result()` — chỉ có khi vừa nộp
 * trong phiên này. Vào thẳng link hoặc tải lại trang thì snapshot mất, màn
 * báo rõ "Chưa có kết quả" thay vì vẽ số liệu rỗng.
 *
 * Số liệu sidebar tính từ data thật (không copy số ảnh mẫu): điểm /10, đúng/
 * sai/chưa làm, thời gian làm bài (nộp − bắt đầu), tốc độ (câu đã trả lời /
 * phút), độ chính xác. In đề đợt này chỉ toast "chưa hỗ trợ" — tính năng in
 * đầy đủ (print stylesheet theo từng loại) là hạng mục riêng.
 */
@Component({
  selector: 'app-test-result',
  standalone: true,
  imports: [PageState, OlButton, OlIcon, QuestionNavigator, QuestionView, ResultSidebar],
  templateUrl: './test-result.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResult implements AfterViewInit, OnDestroy {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);
  private readonly testId = inject(ActivatedRoute).snapshot.paramMap.get('testId') ?? '';

  /** `null` = chưa nộp trong phiên này. */
  readonly result = signal<TestResultData | null>(null);
  /** Câu đang xem — ô tương ứng trong lưới sidebar viền đậm. */
  readonly currentStepId = signal<string>('');

  /**
   * Ô footer chi tiết — cùng 6 trạng thái như màn làm bài, nhưng theo kết
   * quả đúng/sai: đúng/sai (nền đặc), đang chọn (ring), đã lưu (chấm bookmark).
   * "Đã lưu" = câu đã đánh dấu (flag) lúc làm bài.
   */
  protected readonly reviewCells = computed<ReviewCell[]>(() => {
    const r = this.result();
    if (!r) return [];
    const flagged = new Set(r.flaggedStepIds);
    return r.questions.map((q) => ({
      stepId: q.stepId,
      status: this.reviewStatus(q),
      sectionId: q.sectionId,
      sectionName: q.sectionName,
      saved: flagged.has(q.stepId),
    }));
  });

  private observer: IntersectionObserver | null = null;

  /** Điểm thang 10 — vd 8.0. */
  protected readonly score10 = computed(() => {
    const r = this.result();
    return r && r.totalPoints ? (r.earnedPoints / r.totalPoints) * 10 : 0;
  });

  protected readonly sidebarModel = computed<ResultSidebarModel | null>(() => {
    const r = this.result();
    if (!r) return null;
    const withStatus = r.questions.map((q) => ({ q, status: this.reviewStatus(q) }));
    const correct = withStatus.filter(({ status }) => status === 'correct').length;
    const wrong = withStatus.filter(({ status }) => status === 'wrong').length;
    const minutes = Math.max(0, Math.round((r.submittedAt - r.startedAt) / 60));
    const answered = correct + wrong;
    const speed = minutes > 0 ? `${this.fmt1(answered / minutes)} câu/phút` : '—';
    const accuracy = r.total ? `${Math.round((correct / r.total) * 100)}%` : '—';
    return {
      score10: this.score10().toFixed(1),
      sections: r.sections.map((section) => {
        const items = withStatus.filter(({ q }) => q.sectionId === section.id);
        return {
          id: section.id,
          name: section.name,
          correct: items.filter(({ status }) => status === 'correct').length,
          total: items.length,
          earnedPoints: items.reduce((sum, { q }) => sum + (q.earnedPoints ?? 0), 0),
          totalPoints: items.reduce((sum, { q }) => sum + q.points, 0),
        };
      }),
      stats: [
        { label: 'Số câu đúng', value: `${correct}` },
        { label: 'Số câu sai', value: `${wrong}` },
        { label: 'Tổng số câu', value: `${r.total}` },
        {
          label: 'Điểm số',
          value: `${this.fmt1(r.earnedPoints)}/${this.fmt1(r.totalPoints)} điểm`,
        },
        { label: 'Thời gian', value: `${minutes} phút` },
        { label: 'Tốc độ', value: speed },
        { label: 'Độ chính xác', value: accuracy },
      ],
      grids: r.sections.map((section) => ({
        id: section.id,
        name: section.name,
        cells: r.questions
          .filter((q) => q.sectionId === section.id)
          .map((q) => ({
            stepId: q.stepId,
            number: q.stepIndex + 1,
            status: this.reviewStatus(q),
          })),
      })),
    };
  });

  constructor() {
    const result = this.store.result(this.testId);
    this.result.set(result);
    this.currentStepId.set(result?.questions[0]?.stepId ?? '');
  }

  ngAfterViewInit(): void {
    this.observeQuestions();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  /** Quay lại: về màn kết quả tổng quan. */
  exit(): void {
    void this.router.navigate(['/onluyenv4/self-study/tests', this.testId, 'result']);
  }

  /** In đề — đợt này chưa hỗ trợ, báo rõ thay vì im lặng. */
  onPrint(_kind: PrintKind): void {
    this.notify.info('Chưa hỗ trợ in trong bản xem trước');
  }

  /** Cuộn tới câu — bấm ô trong lưới sidebar. */
  scrollTo(stepId: string): void {
    this.currentStepId.set(stepId);
    // `?.` thứ hai: jsdom (unit test) không có `scrollIntoView` — trình duyệt có.
    document
      .getElementById(`question-${stepId}`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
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

  /** Số nguyên giữ nguyên, số lẻ giữ 1 chữ số thập phân. */
  private fmt1(v: number): string {
    return Number.isInteger(v) ? `${v}` : v.toFixed(1);
  }

  /** Ô đang xem theo vị trí cuộn — `IntersectionObserver` vắng ở jsdom thì chỉ bấm mới đổi. */
  private observeQuestions(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer?.disconnect();
    const elements = [...document.querySelectorAll('[id^="question-"]')];
    if (!elements.length) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const top = visible[0];
        if (top) this.currentStepId.set(top.target.id.replace('question-', ''));
      },
      // Trừ top bar dính đỉnh (~60px) để câu đang đọc thật sự là câu trên cùng.
      { rootMargin: '-80px 0px -60% 0px' },
    );
    elements.forEach((el) => this.observer?.observe(el));
  }
}
