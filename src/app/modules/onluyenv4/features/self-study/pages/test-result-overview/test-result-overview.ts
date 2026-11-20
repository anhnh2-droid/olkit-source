import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_alt_arrow_left_linear,
  solar_chart_square_bold_duotone,
  solar_check_circle_bold,
  solar_clock_circle_bold,
  solar_close_circle_bold,
  solar_magnifier_linear,
  solar_minus_circle_bold,
  solar_refresh_bold_duotone,
} from '@edmicro/olkit-icons/solar';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlTable, OlTableRow } from '@edmicro/olkit/table';
import {
  AnswerType,
  type QuestionDetail,
  type ReviewCellStatus,
  type TestResult as TestResultData,
} from '../../../../shared/models/test.types';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { TestGuideModal } from '../tests/test-guide-modal/test-guide-modal';
import { TestSessionStore } from '../../../../core/services/test-session.store';

/**
 * Màn kết quả tổng quan (SC05) — `/onluyenv4/self-study/tests/:testId/result`.
 * Tài liệu: `docs/pages/self-study-tests.md`, spec `docs/pages/exam-overview-spec.md`.
 *
 * Layout theo ảnh mẫu user gửi 2026-11-20: nút Thoát góc trên trái, tiêu đề
 * "Hoàn thành bài kiểm tra" + tên đề, mascot cú, thẻ Điểm tổng /10, 4 chip
 * thống kê, bảng "Kết quả theo từng phần" (CHỈ khi đề nhiều phần), nút chính
 * "Xem chi tiết" + nút phụ "Làm lại". Số liệu tính từ data thật (không copy
 * số ảnh mẫu). Không vẽ blob trang trí nền như ảnh — giữ nền neutral theo DS.
 *
 * Kết quả đọc từ snapshot `TestSessionStore.result()` — chỉ có khi vừa nộp
 * trong phiên này. Vào thẳng link hoặc tải lại trang thì snapshot mất, màn
 * báo rõ "Chưa có kết quả" thay vì vẽ số liệu rỗng.
 *
 * "Làm lại": mở lại modal hướng dẫn (SC01); bấm "Bắt đầu" thì vào màn làm bài
 * với phiên mới (phiên cũ đã đóng lúc nộp nên `store.start()` tạo phiên mới).
 */
@Component({
  selector: 'app-test-result-overview',
  standalone: true,
  imports: [
    PageState,
    OlButton,
    OlIcon,
    OlProgress,
    OlTable,
    OlTableRow,
    TestGuideModal,
  ],
  providers: [
    provideOlIcons({
      solar_alt_arrow_left_linear,
      solar_chart_square_bold_duotone,
      solar_check_circle_bold,
      solar_clock_circle_bold,
      solar_close_circle_bold,
      solar_magnifier_linear,
      solar_minus_circle_bold,
      solar_refresh_bold_duotone,
    }),
  ],
  templateUrl: './test-result-overview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResultOverview {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly testId = inject(ActivatedRoute).snapshot.paramMap.get('testId') ?? '';

  /** `null` = chưa nộp trong phiên này. */
  readonly result = signal<TestResultData | null>(null);
  /** Modal hướng dẫn khi bấm "Làm lại". */
  readonly guideOpen = signal<boolean>(false);

  /** Điểm thang 10 — vd 8.0. */
  protected readonly score10 = computed(() => {
    const r = this.result();
    return r && r.totalPoints ? (r.earnedPoints / r.totalPoints) * 10 : 0;
  });

  protected readonly counts = computed(() => {
    const r = this.result();
    if (!r) return { correct: 0, wrong: 0, unanswered: 0 };
    const correct = r.correct;
    const unanswered = r.questions.filter(
      (q) => this.reviewStatus(q) === 'unanswered',
    ).length;
    return { correct, wrong: r.total - correct - unanswered, unanswered };
  });

  protected readonly minutes = computed(() => {
    const r = this.result();
    return r ? Math.max(0, Math.round((r.submittedAt - r.startedAt) / 60)) : 0;
  });

  protected readonly multiSection = computed(() => (this.result()?.sections.length ?? 0) > 1);

  protected readonly sectionStats = computed(() => {
    const r = this.result();
    if (!r) return [];
    return r.sections.map((section) => {
      const items = r.questions.filter((q) => q.sectionId === section.id);
      const correct = items.filter((q) => this.reviewStatus(q) === 'correct').length;
      const unanswered = items.filter((q) => this.reviewStatus(q) === 'unanswered').length;
      const earned = items.reduce((sum, q) => sum + (q.earnedPoints ?? 0), 0);
      const total = items.reduce((sum, q) => sum + q.points, 0);
      return {
        id: section.id,
        name: section.name,
        earned,
        total,
        correct,
        wrong: items.length - correct - unanswered,
        unanswered,
        percent: total ? Math.round((earned / total) * 100) : 0,
      };
    });
  });

  constructor() {
    this.result.set(this.store.result(this.testId));
  }

  /** Thoát: về danh sách đề. */
  exit(): void {
    void this.router.navigate(['/onluyenv4/self-study/tests']);
  }

  /** Xem chi tiết: sang màn xem chi tiết từng câu. */
  viewDetail(): void {
    void this.router.navigate([
      '/onluyenv4/self-study/tests',
      this.testId,
      'result',
      'detail',
    ]);
  }

  /** Làm lại: mở lại modal hướng dẫn. */
  redo(): void {
    this.guideOpen.set(true);
  }

  /** Bấm "Bắt đầu" trong modal hướng dẫn: vào màn làm bài với phiên mới. */
  startRedo(): void {
    this.guideOpen.set(false);
    void this.router.navigate(['/onluyenv4/self-study/tests', this.testId, 'attempt']);
  }

  /** Trạng thái một câu — MCQ: chọn đúng đáp án; Đúng/Sai: đúng hết các ý. */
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
  protected fmt1(v: number): string {
    return Number.isInteger(v) ? `${v}` : v.toFixed(1);
  }
}
