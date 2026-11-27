import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  Injector,
  afterNextRender,
  OnDestroy,
  signal,
} from '@angular/core';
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
  ResultSidebar,
  type ResultSidebarModel,
} from '../../components/result-sidebar/result-sidebar';
import {
  ReportDraft,
  ReportQuestionModal,
} from '../test-player/report-question-modal/report-question-modal';
import { sectionDisplay } from '../../../../shared/utils/section-label';
import { pickVisibleQuestion } from '../../../../shared/utils/visible-question';
import { TestSessionStore } from '../../../../core/services/test-session.store';

/** Bộ lọc câu ở màn chi tiết (Stitch SC06, Q14) — khôi phục 2026-11-26 theo yêu cầu user. */
export type ReviewFilter = 'all' | 'correct' | 'wrong' | 'unanswered' | 'flagged';

/**
 * Xem kết quả chi tiết — `/onluyenv4/self-study/tests/:testId/result/detail`.
 * Tài liệu: `docs/pages/self-study-tests.md`, spec `docs/pages/exam-stitch-spec.md`.
 *
 * Stitch SC06 (Q1: CHỈ lưới sidebar, KHÔNG footer): top bar sáng (Quay lại
 * + tên đề) + sidebar trái (điểm /10, thống kê, lưới câu hỏi theo phần —
 * điểm phần cùng hàng tên phần, legend + link in đã bỏ theo Stitch,
 * fidelity 2026-11-23) + cột chi tiết (chip lọc dính dưới top bar,
 * tiêu đề phần, từng câu có điểm x/y, trạng thái đúng/sai, lời giải).
 * Hàng lọc câu (chip lọc Q14) khôi phục 2026-11-26 theo yêu cầu user
 * (đã bỏ 2026-11-25, user đổi ý) — nhãn "Bỏ qua" thay "Chưa làm".
 * Đề 1 phần (2026-11-26, user chốt): màn chi tiết ẩn tên phần — pill
 * nhãn phần ở cột nội dung + hàng tiêu đề nhóm trong sidebar; caption
 * hướng dẫn giữ lại.
 * Mobile: thẻ tóm tắt + nút "Xem thống kê" mở sidebar (Q14).
 *
 * Kết quả đọc từ snapshot `TestSessionStore.result()` — chỉ có khi vừa nộp
 * trong phiên này. Vào thẳng link hoặc tải lại trang thì snapshot mất, màn
 * báo rõ "Chưa có kết quả" thay vì vẽ số liệu rỗng.
 *
 * Số liệu sidebar tính từ data thật (không copy số ảnh mẫu): điểm /10, đúng/
 * sai/bỏ qua, thời gian làm bài (nộp − bắt đầu), tốc độ (câu đã trả lời /
 * phút), độ chính xác (2026-11-26, user chốt: sidebar chỉ 7 mục + Danh sách
 * câu hỏi — BỎ "Tổng số câu" và "Tổng điểm đạt", THÊM "Số câu bỏ qua").
 * In đề là hạng mục riêng sau này — sidebar hiện không có link in.
 */
@Component({
  selector: 'app-test-result',
  standalone: true,
  imports: [PageState, OlIcon, QuestionView, ResultSidebar, ReportQuestionModal],
  providers: [provideOlIcons({ solar_alt_arrow_left_linear })],
  templateUrl: './test-result.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResult implements AfterViewInit, OnDestroy {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);
  private readonly testId = inject(ActivatedRoute).snapshot.paramMap.get('testId') ?? '';
  private readonly injector = inject(Injector);

  /** `null` = chưa nộp trong phiên này. */
  readonly result = signal<TestResultData | null>(null);
  /** Câu đang xem — ô tương ứng trong lưới sidebar có ring. */
  readonly currentStepId = signal<string>('');

  /** Bộ lọc câu đang chọn (Stitch SC06, Q14). */
  readonly filter = signal<ReviewFilter>('all');
  /** Sidebar mở trên mobile (nút "Xem thống kê" trong thẻ tóm tắt). */
  readonly mobileStatsOpen = signal<boolean>(false);

  /** Câu đang mở hộp Báo lỗi (`null` = không mở). */
  readonly reportTarget = signal<QuestionDetail | null>(null);
  readonly reportOpen = signal<boolean>(false);

  private observer: IntersectionObserver | null = null;

  /** rAF đang chờ cho listener cuộn (rAF-throttle) — 0 = không chờ. */
  private scrollRaf = 0;
  /** Handler cuộn window — giữ tham chiếu để gỡ ở `ngOnDestroy`. */
  private readonly onScroll = (): void => {
    if (this.scrollRaf) return;
    // jsdom (unit test) không có rAF thì tính ngay đồng bộ.
    if (typeof requestAnimationFrame === 'undefined') {
      this.updateCurrentFromRects();
      return;
    }
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = 0;
      this.updateCurrentFromRects();
    });
  };

  /** Điểm thang 10 — vd 8.0. */
  protected readonly score10 = computed(() => {
    const r = this.result();
    return r && r.totalPoints ? (r.earnedPoints / r.totalPoints) * 10 : 0;
  });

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

  /** Câu đang hiện sau khi lọc — tiêu đề phần + IntersectionObserver theo danh sách này. */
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

  /** Các câu bị lọc ra — ô tương ứng trong lưới sidebar mờ 40% (Stitch SC06, Q14). */
  protected readonly dimStepIds = computed(() => {
    const r = this.result();
    if (!r) return new Set<string>();
    const visible = new Set(this.visibleQuestions().map((q) => q.stepId));
    return new Set(r.questions.filter((q) => !visible.has(q.stepId)).map((q) => q.stepId));
  });

  /** Tóm tắt cho thẻ mobile: điểm + đúng/sai/chưa làm. */
  protected readonly summaryCounts = computed(() => {
    const r = this.result();
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    for (const q of r?.questions ?? []) {
      const s = this.reviewStatus(q);
      if (s === 'correct') correct++;
      else if (s === 'wrong') wrong++;
      else unanswered++;
    }
    return { score10: this.score10().toFixed(1), correct, wrong, unanswered };
  });

  protected readonly sidebarModel = computed<ResultSidebarModel | null>(() => {
    const r = this.result();
    if (!r) return null;
    const flagged = this.flaggedByStep();
    const withStatus = r.questions.map((q) => ({ q, status: this.reviewStatus(q) }));
    const correct = withStatus.filter(({ status }) => status === 'correct').length;
    const wrong = withStatus.filter(({ status }) => status === 'wrong').length;
    const unanswered = withStatus.filter(({ status }) => status === 'unanswered').length;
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
        { label: 'Số câu bỏ qua', value: `${unanswered}` },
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
            saved: flagged.has(q.stepId),
          })),
      })),
    };
  });

  constructor() {
    const result = this.store.result(this.testId);
    this.result.set(result);
    this.currentStepId.set(result?.questions[0]?.stepId ?? '');

    // Lọc đổi danh sách câu trong DOM → quan sát lại các thẻ câu sau render.
    effect(() => {
      void this.visibleQuestions();
      afterNextRender(() => this.observeQuestions(), { injector: this.injector });
    });
  }

  ngAfterViewInit(): void {
    this.observeQuestions();
    // Listener cuộn (rAF-throttle) — xem `updateCurrentFromRects`: observer
    // không fire callback khi cuộn mượt tới đáy trang nên phải tính lại ở đây.
    window.addEventListener('scroll', this.onScroll, { passive: true });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    window.removeEventListener('scroll', this.onScroll);
    if (this.scrollRaf) cancelAnimationFrame(this.scrollRaf);
  }

  /** Quay lại: về màn kết quả tổng quan. */
  exit(): void {
    void this.router.navigate(['/onluyenv4/self-study/tests', this.testId, 'result']);
  }

  /** Cuộn tới câu — bấm ô trong lưới sidebar. */
  scrollTo(stepId: string): void {
    this.currentStepId.set(stepId);
    // `?.` thứ hai: jsdom (unit test) không có `scrollIntoView` — trình duyệt có.
    document
      .getElementById(`question-${stepId}`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }

  /** Đổi bộ lọc câu (Stitch SC06, Q14). */
  setFilter(f: ReviewFilter): void {
    this.filter.set(f);
  }

  /** Mở/đóng sidebar trên mobile (nút "Xem thống kê" trong thẻ tóm tắt). */
  toggleMobileStats(): void {
    this.mobileStatsOpen.update((v) => !v);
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
   * pill nhãn phần ở cột nội dung + hàng tiêu đề nhóm trong sidebar.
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

  /** Số nguyên giữ nguyên, số lẻ giữ 1 chữ số thập phân. */
  private fmt1(v: number): string {
    return Number.isInteger(v) ? `${v}` : v.toFixed(1);
  }

  /**
   * Tính lại câu đang xem từ vị trí các thẻ câu — dùng chung cho
   * `IntersectionObserver` và listener cuộn window.
   *
   * Chỉ dựa vào observer thì ring kẹt ở câu cuối: khi cuộn mượt tới đáy
   * trang, observer không fire callback nào nữa (câu cuối không vào band,
   * câu trước không rời band) nên fallback đáy trang trong
   * `pickVisibleQuestion` không bao giờ chạy. Listener cuộn (rAF-throttle)
   * gọi lại hàm này mỗi khung hình khi đang cuộn nên tới đáy là tính đúng
   * câu cuối (bug verify v5: bấm ô cuối sidebar → cuộn đúng nhưng ring kẹt).
   */
  private updateCurrentFromRects(): void {
    const rects = [...document.querySelectorAll('[id^="question-"]')].map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.id.replace('question-', ''), top: r.top, bottom: r.bottom };
    });
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;
    // 130 phải khớp rootMargin '-130px ...' bên dưới: top bar 64px + dải
    // chip lọc dính ~52px = mép dưới dải lọc ở 116px; band 130 nằm trong
    // khe 16px giữa các thẻ câu (đáy thẻ trước 128px, đỉnh thẻ đích 144px
    // với scroll-mt-36) nên ring đúng ô đã bấm. (Khi bỏ dải lọc 2026-11-25
    // band là 96 = scroll-mt-24; khôi phục dải lọc 2026-11-26 thì band
    // phải về 130 — giữ 96 sẽ che đỉnh thẻ dưới dải lọc và ring kẹt ở
    // câu trước, vì đáy thẻ trước vẫn giao band.)
    const id = pickVisibleQuestion(rects, 130, window.innerHeight * 0.4, atBottom);
    if (id) this.currentStepId.set(id);
  }

  /** Ô đang xem theo vị trí cuộn — `IntersectionObserver` vắng ở jsdom thì listener cuộn vẫn chạy. */
  private observeQuestions(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer?.disconnect();
    const elements = [...document.querySelectorAll('[id^="question-"]')];
    if (!elements.length) return;
    this.observer = new IntersectionObserver(() => this.updateCurrentFromRects(), {
      // Trừ top bar (64px) + dải chip lọc dính (~52px) để câu đang đọc thật sự là câu trên cùng.
      rootMargin: '-130px 0px -60% 0px',
    });
    elements.forEach((el) => this.observer?.observe(el));
  }
}
