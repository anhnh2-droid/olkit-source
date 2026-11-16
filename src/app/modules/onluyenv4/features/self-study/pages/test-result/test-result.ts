import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OlCard } from '@edmicro/olkit/card';
import { OlProgress } from '@edmicro/olkit/progress';
import { type ReviewCell, type TestResult as TestResultData } from '../../../../shared/models/test.types';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { PlayerHeader } from '../../components/player-header/player-header';
import { QuestionNavigator } from '../../components/question-navigator/question-navigator';
import { QuestionView } from '../../components/question-view/question-view';
import { ExamWatermark } from '../../components/exam-watermark/exam-watermark';
import { TestSessionStore } from '../../../../core/services/test-session.store';

/**
 * Xem kết quả — `/onluyenv4/self-study/tests/:testId/result`.
 * Tài liệu: `docs/pages/self-study-tests.md`.
 *
 * Giống màn làm bài (header navy 2 hàng + câu xếp dọc + watermark), nhưng mỗi
 * câu thêm trạng thái đúng/sai + lời giải, footer tô theo đúng/sai/chưa làm.
 *
 * Kết quả đọc từ snapshot `TestSessionStore.result()` — chỉ có khi vừa nộp
 * trong phiên này. Vào thẳng link hoặc tải lại trang thì snapshot mất, màn
 * báo rõ "Chưa có kết quả" thay vì vẽ số liệu rỗng.
 */
@Component({
  selector: 'app-test-result',
  standalone: true,
  imports: [PageState, OlCard, OlProgress, PlayerHeader, QuestionNavigator, QuestionView, ExamWatermark],
  templateUrl: './test-result.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResult {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly testId = inject(ActivatedRoute).snapshot.paramMap.get('testId') ?? '';

  /** `null` = chưa nộp trong phiên này. */
  readonly result = signal<TestResultData | null>(null);

  protected readonly scoreLabel = computed(() => {
    const r = this.result();
    return r ? `${r.earnedPoints}/${r.totalPoints} điểm` : '';
  });

  protected readonly scorePercent = computed(() => {
    const r = this.result();
    return r && r.totalPoints ? Math.round((r.earnedPoints / r.totalPoints) * 100) : 0;
  });

  protected readonly scoreText = computed(() => {
    const r = this.result();
    return r ? `${r.correct}/${r.total} câu đúng · ${r.earnedPoints}/${r.totalPoints} điểm` : '';
  });

  /** Trạng thái từng câu cho vòng tròn số câu dưới footer. */
  protected readonly reviewCells = computed<ReviewCell[]>(() =>
    (this.result()?.questions ?? []).map((q) => ({
      stepId: q.stepId,
      status: !q.userOptionId.length
        ? 'unanswered'
        : q.userOptionId[0] === q.correctOptionId
          ? 'correct'
          : 'wrong',
    })),
  );

  constructor() {
    this.result.set(this.store.result(this.testId));
  }

  /** Về danh sách đề. */
  exit(): void {
    void this.router.navigate(['/onluyenv4/self-study/tests']);
  }

  /** Cuộn tới câu — bấm vòng tròn số câu dưới footer. */
  scrollTo(stepId: string): void {
    // `?.` thứ hai: jsdom (unit test) không có `scrollIntoView` — trình duyệt có.
    document
      .getElementById(`question-${stepId}`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }
}
