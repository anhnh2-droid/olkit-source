import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { interval } from 'rxjs';
import {
  AnswerType,
  type QuestionDetail,
  type SidebarQuestion,
  StepStatus,
  type TestInfo,
  type TestSummary,
} from '../../../../shared/models/test.types';
import { NotifyService } from '../../../../core/services/notify.service';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { PlayerHeader } from '../../components/player-header/player-header';
import { QuestionNavigator } from '../../components/question-navigator/question-navigator';
import { QuestionView, type SaveState } from '../../components/question-view/question-view';
import { ExamWatermark } from '../../components/exam-watermark/exam-watermark';
import { ReportDraft, ReportQuestionModal } from './report-question-modal/report-question-modal';
import { SubmitConfirmModal } from '../../components/submit-confirm-modal/submit-confirm-modal';
import { ExamConfirmModal } from '../../components/exam-confirm-modal/exam-confirm-modal';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_info_circle_linear } from '@edmicro/olkit-icons/solar';
import {
  clockOffset,
  formatClock,
  formatMinutesSeconds,
  remainingSeconds,
  secondsUntilSubmit,
  serverNow,
} from '../../../../shared/utils/countdown';
import { sectionDisplay } from '../../../../shared/utils/section-label';
import { pickVisibleQuestion } from '../../../../shared/utils/visible-question';
import { TestSessionStore } from '../../../../core/services/test-session.store';

const ANSWERED = new Set([StepStatus.Doing, StepStatus.DoingAndReviewLater]);
const FLAGGED = new Set([StepStatus.ReviewLater, StepStatus.DoingAndReviewLater]);

/** Toast nhắc nộp sớm tự ẩn sau 4 giây (Stitch SC02, Q8). */
const EARLY_TOAST_MS = 4_000;
/** Trạng thái "Đang lưu…" hiện bao lâu sau mỗi lần chọn đáp án (Stitch Q7). */
const SAVING_MS = 400;

/**
 * Làm bài — `/onluyenv4/self-study/tests/:testId/attempt`. Figma `431:3607`.
 * Tài liệu: `docs/pages/self-study-tests.md`.
 *
 * Từ 2026-11-16: TẤT CẢ câu xếp dọc trên một trang (theo ảnh trang thi),
 * không còn kiểu một-câu-một-trang. Header navy 2 hàng + footer vòng tròn
 * số câu do chính trang vẽ (route `header: { variant: 'none', chrome:
 * 'exam' }` — khung thi ẩn menu + header chung).
 *
 * Phiên làm bài ở `TestSessionStore` (đồng bộ, trong bộ nhớ). Chọn đáp án là
 * ghi ngay vào store — không có nút Lưu; mỗi câu hiện trạng thái "Đang lưu…"
 * ~400ms rồi "Đã lưu" (Stitch SC02, Q7).
 *
 * ## Đồng hồ
 *
 * Mỗi lần mở đề: lưu độ lệch giờ "máy chủ" (`serverTime`) với giờ máy và đặt
 * lại `tick` cùng lúc — giữ `tick` cũ thì đồng hồ trễ tới 1 giây. Xem
 * `shared/utils/countdown.ts`. Stitch SC02: đồng hồ KHÔNG đổi màu khi sắp hết
 * giờ (bỏ cảnh báo đỏ ≤ 5 phút của bản cũ — Q20).
 *
 * ## Luật nộp
 *
 * Nút Nộp luôn bấm được (Stitch SC02, Q8). Bấm trước mốc 2/3 thời gian thì
 * hiện toast vàng "Bạn có thể nộp bài sau MM:SS nữa." (tự ẩn sau 4s), không
 * mở pop-up. Qua mốc thì mở pop-up xác nhận (`submit-confirm-modal`); bấm
 * "Nộp bài" trong pop-up mới gọi `confirmSubmit()`. Hết giờ thì tự nộp,
 * không hỏi, bỏ qua luật 2/3.
 */
@Component({
  selector: 'app-test-player',
  standalone: true,
  imports: [
    PageState,
    PlayerHeader,
    QuestionNavigator,
    QuestionView,
    ExamWatermark,
    ReportQuestionModal,
    SubmitConfirmModal,
    ExamConfirmModal,
    OlIcon,
  ],
  providers: [provideOlIcons({ solar_info_circle_linear })],
  templateUrl: './test-player.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestPlayer implements AfterViewInit, OnDestroy {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);

  private readonly testId = inject(ActivatedRoute).snapshot.paramMap.get('testId') ?? '';

  /** `null` = không có đề này (link sai, đề bị gỡ). */
  readonly info = signal<TestInfo | null>(null);
  readonly questions = signal<SidebarQuestion[]>([]);
  /** Tất cả câu của đề, xếp dọc — tải một lần lúc mở đề. */
  readonly details = signal<QuestionDetail[]>([]);

  /** Câu đang mở hộp Báo lỗi (`null` = không mở). */
  readonly reportTarget = signal<QuestionDetail | null>(null);
  readonly reportOpen = signal<boolean>(false);

  /** Pop-up xác nhận nộp bài khi chưa hết giờ. */
  readonly submitOpen = signal<boolean>(false);

  /** Pop-up xác nhận rời bài làm khi chưa nộp (Stitch SC02, Q9). */
  readonly leaveOpen = signal<boolean>(false);
  /** Hàm giải quyết promise của `canLeave()` — `null` = không chờ rời. */
  private leaveResolve: ((value: boolean) => void) | null = null;

  /** Toast nhắc nộp sớm — `null` = không hiện. */
  readonly earlyToast = signal<string | null>(null);
  private earlyToastTimer: ReturnType<typeof setTimeout> | null = null;

  /** Câu đang trong trạng thái "Đang lưu…" sau khi chọn đáp án. */
  private readonly savingSteps = signal<ReadonlySet<string>>(new Set());
  private readonly savingTimers = new Map<string, ReturnType<typeof setTimeout>>();

  /** Câu đang xem theo vị trí cuộn — vòng tròn hiện tại ở footer. */
  readonly currentStepId = signal<string>('');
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

  /** Đã nộp — chặn nộp hai lần và cho rời trang không hỏi. */
  private submitted = false;

  // ── Đồng hồ ──────────────────────────────────────────────────────────
  private readonly offset = signal<number | null>(null);
  private readonly tick = signal<number>(Date.now());

  private readonly now = computed(() => {
    const offset = this.offset();
    return offset === null ? null : serverNow(offset, this.tick());
  });

  readonly remaining = computed(() => {
    const now = this.now();
    const first = this.details()[0];
    return now === null || !first ? null : remainingSeconds(first.endTimeByTest, now);
  });

  readonly clock = computed(() => {
    const r = this.remaining();
    return r === null ? '--:--:--' : formatClock(r);
  });

  /** Đáp án đã chọn từng câu — cho `question-view`. */
  readonly selectedByStep = computed(
    () => new Map(this.details().map((d) => [d.stepId, d.userOptionId[0] ?? ''] as const)),
  );

  /** Đánh dấu từng câu — cho `question-view`. */
  readonly flaggedByStep = computed(() => {
    const flagged = new Set(
      this.questions()
        .filter((q) => FLAGGED.has(q.status))
        .map((q) => q.stepId),
    );
    return flagged;
  });

  /** Trạng thái lưu từng câu — cho `question-view` (Stitch Q7). */
  readonly saveStateByStep = computed(() => {
    const saving = this.savingSteps();
    return new Map(
      this.details().map((d) => {
        const answered =
          d.userOptionId.length > 0 ||
          (d.statements ?? []).some((s) => s.userAnswer !== null);
        const state: SaveState = !answered
          ? 'none'
          : saving.has(d.stepId)
            ? 'saving'
            : 'saved';
        return [d.stepId, state] as const;
      }),
    );
  });

  /** Số câu đã trả lời / tổng — hộp xác nhận nộp. */
  readonly answeredCount = computed(
    () => this.questions().filter((s) => ANSWERED.has(s.status)).length,
  );
  readonly totalCount = computed(() => this.questions().length);

  /** Số liệu cho hộp xác nhận nộp. */
  readonly summary = computed<TestSummary>(() => ({
    attempted: this.answeredCount(),
    unAttempted: this.totalCount() - this.answeredCount(),
    totalQuestion: this.totalCount(),
  }));

  /** ← Thoát: về danh sách đề — `leavePlayerGuard` hỏi khi chưa nộp. */
  exit(): void {
    void this.router.navigate(['/onluyenv4/self-study/tests']);
  }

  constructor() {
    this.start();

    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.tick.set(Date.now()));

    effect(() => {
      if (this.remaining() === 0 && !this.submitted) void this.submit(true);
    });

    // Đóng pop-up rời bài bằng X/nền/Esc thì coi như "Ở lại" — `ol-modal`
    // chỉ lật `isOpen` về false, không gọi callback nào.
    effect(() => {
      if (!this.leaveOpen() && this.leaveResolve) this.resolveLeave(false);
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
    this.savingTimers.forEach((t) => clearTimeout(t));
    if (this.earlyToastTimer) clearTimeout(this.earlyToastTimer);
  }

  // ── Mở đề ────────────────────────────────────────────────────────────

  private start(): void {
    try {
      const info = this.store.start(this.testId);
      this.info.set(info);
      this.refresh();
      const first = this.details()[0];
      if (first) {
        const nowMs = Date.now();
        this.offset.set(clockOffset(first.serverTime, nowMs));
        this.tick.set(nowMs);
      }
      this.currentStepId.set(this.details()[0]?.stepId ?? '');
    } catch {
      this.info.set(null);
    }
  }

  /** Đọc lại lưới số câu + đáp án từng câu sau mỗi thay đổi. */
  private refresh(): void {
    this.questions.set(this.store.navigator(this.testId));
    const prev = this.details();
    this.details.set(
      prev.length > 0
        ? prev.map((d) => this.store.question(this.testId, d.stepId))
        : this.questions().map((s) => this.store.question(this.testId, s.stepId)),
    );
  }

  // ── Thao tác ─────────────────────────────────────────────────────────

  /** Cuộn tới câu — bấm vòng tròn số câu dưới footer. */
  scrollTo(stepId: string): void {
    this.currentStepId.set(stepId);
    // `?.` thứ hai: jsdom (unit test) không có `scrollIntoView` — trình duyệt có.
    document
      .getElementById(`question-${stepId}`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }

  choose(stepId: string, optionId: string): void {
    if (this.submitted) return;
    this.store.answer(stepId, optionId);
    this.refresh();
    this.markSaving(stepId);
  }

  /** Chọn Đúng/Sai cho một ý của câu TrueFalse. */
  chooseTrueFalse(stepId: string, statementId: string, value: boolean): void {
    if (this.submitted) return;
    this.store.answerTrueFalse(stepId, statementId, value);
    this.refresh();
    this.markSaving(stepId);
  }

  toggleFlag(stepId: string): void {
    this.store.toggleFlag(stepId);
    this.refresh();
  }

  toggleFullscreen(): void {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen();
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
   * Nộp bài. `timeUp` = hết giờ: nộp luôn, không hỏi, không xét luật 2/3.
   * Chưa hết giờ: chưa qua mốc 2/3 thì toast vàng nhắc thời gian còn lại
   * (Stitch Q8); qua mốc thì mở pop-up xác nhận (`submit-confirm-modal`);
   * bấm "Nộp bài" trong pop-up mới gọi `confirmSubmit()`.
   */
  submit(timeUp = false): void {
    if (this.submitted) return;
    if (!timeUp) {
      const wait = this.waitUntilSubmit();
      if (wait > 0) {
        this.showEarlyToast(wait);
        return;
      }
      this.submitOpen.set(true);
      return;
    }
    this.confirmSubmit(true);
  }

  /** Đã xác nhận nộp (qua pop-up, hoặc hết giờ tự nộp). */
  confirmSubmit(timeUp = false): void {
    if (this.submitted) return;
    this.submitted = true;
    this.submitOpen.set(false);
    this.store.submit(this.testId);
    if (timeUp) this.notify.info('Đã hết giờ, bài đã được nộp.');
    else this.notify.success('Đã nộp bài.');
    void this.router.navigate(['/onluyenv4/self-study/tests', this.testId, 'result']);
  }

  /** Dùng bởi `leavePlayerGuard`: đã nộp (hoặc không có đề) thì đi luôn, chưa thì hỏi (Stitch SC02, Q9). */
  canLeave(): Promise<boolean> {
    if (this.submitted || !this.info()) return Promise.resolve(true);
    this.leaveOpen.set(true);
    return new Promise<boolean>((resolve) => {
      this.leaveResolve = resolve;
    });
  }

  /** Bấm "Rời đi" trong pop-up xác nhận rời bài. */
  confirmLeave(): void {
    this.leaveOpen.set(false);
    this.resolveLeave(true);
  }

  /** Bấm "Ở lại làm bài" trong pop-up xác nhận rời bài. */
  cancelLeave(): void {
    this.leaveOpen.set(false);
    this.resolveLeave(false);
  }

  private resolveLeave(value: boolean): void {
    const resolve = this.leaveResolve;
    this.leaveResolve = null;
    resolve?.(value);
  }

  // ── Trợ giúp ────────────────────────────────────────────────────────

  /** Giây còn lại tới mốc được nộp (2/3 thời gian) — 0 = đã qua mốc. */
  private waitUntilSubmit(): number {
    const now = this.now();
    const info = this.info();
    if (now === null || !info) return 0;
    return secondsUntilSubmit(info.startTime, info.duration, now);
  }

  private showEarlyToast(waitSeconds: number): void {
    this.earlyToast.set(`Bạn có thể nộp bài sau ${formatMinutesSeconds(waitSeconds)} nữa.`);
    if (this.earlyToastTimer) clearTimeout(this.earlyToastTimer);
    this.earlyToastTimer = setTimeout(() => this.earlyToast.set(null), EARLY_TOAST_MS);
  }

  /** Đánh dấu câu đang lưu ~400ms sau mỗi lần chọn đáp án (Stitch Q7). */
  private markSaving(stepId: string): void {
    const prev = this.savingTimers.get(stepId);
    if (prev) clearTimeout(prev);
    this.savingSteps.update((s) => new Set(s).add(stepId));
    this.savingTimers.set(
      stepId,
      setTimeout(() => {
        this.savingSteps.update((s) => {
          const next = new Set(s);
          next.delete(stepId);
          return next;
        });
        this.savingTimers.delete(stepId);
      }, SAVING_MS),
    );
  }

  /** Câu đầu tiên của một phần — vẽ tiêu đề phần trước nó (Stitch SC02). */
  isSectionStart(q: QuestionDetail): boolean {
    const list = this.details();
    const i = list.findIndex((d) => d.stepId === q.stepId);
    return i === 0 || list[i - 1].sectionId !== q.sectionId;
  }

  /** Nhãn + gợi ý của phần chứa câu (Stitch SC02). */
  sectionLabel(q: QuestionDetail): { label: string; hint: string } {
    const hasTrueFalse = this.details().some(
      (d) => d.sectionId === q.sectionId && d.typeAnswer === AnswerType.TrueFalse,
    );
    return sectionDisplay(q.sectionName, hasTrueFalse);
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
   * câu cuối (bug verify v5: bấm pill cuối → cuộn đúng nhưng ring kẹt).
   */
  private updateCurrentFromRects(): void {
    const rects = [...document.querySelectorAll('[id^="question-"]')].map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.id.replace('question-', ''), top: r.top, bottom: r.bottom };
    });
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;
    // 110 phải khớp rootMargin '-110px ...' bên dưới; band dưới = 40% viewport.
    const id = pickVisibleQuestion(rects, 110, window.innerHeight * 0.4, atBottom);
    if (id) this.currentStepId.set(id);
  }

  /** Ô đang xem theo vị trí cuộn — `IntersectionObserver` vắng ở jsdom thì listener cuộn vẫn chạy. */
  private observeQuestions(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer?.disconnect();
    const elements = [...document.querySelectorAll('[id^="question-"]')];
    if (!elements.length) return;
    this.observer = new IntersectionObserver(() => this.updateCurrentFromRects(), {
      // Trừ header dính đỉnh (~100px, 2 hàng) để câu đang đọc thật sự là câu trên cùng.
      rootMargin: '-110px 0px -60% 0px',
    });
    elements.forEach((el) => this.observer?.observe(el));
  }
}
