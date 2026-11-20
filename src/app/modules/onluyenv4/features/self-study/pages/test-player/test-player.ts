import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { interval } from 'rxjs';
import {
  type QuestionDetail,
  type SidebarQuestion,
  StepStatus,
  type TestInfo,
  type TestSummary,
} from '../../../../shared/models/test.types';
import { DialogService } from '../../../../core/services/dialog.service';
import { NotifyService } from '../../../../core/services/notify.service';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { PlayerHeader } from '../../components/player-header/player-header';
import { QuestionNavigator } from '../../components/question-navigator/question-navigator';
import { QuestionView } from '../../components/question-view/question-view';
import { ExamWatermark } from '../../components/exam-watermark/exam-watermark';
import { ReportDraft, ReportQuestionModal } from './report-question-modal/report-question-modal';
import { SubmitConfirmModal } from '../../components/submit-confirm-modal/submit-confirm-modal';
import {
  clockOffset,
  formatClock,
  formatWait,
  remainingSeconds,
  secondsUntilSubmit,
  serverNow,
} from '../../../../shared/utils/countdown';
import { TestSessionStore } from '../../../../core/services/test-session.store';

const ANSWERED = new Set([StepStatus.Doing, StepStatus.DoingAndReviewLater]);
const FLAGGED = new Set([StepStatus.ReviewLater, StepStatus.DoingAndReviewLater]);

/** Còn dưới ngưỡng này thì đồng hồ đổi màu cảnh báo, giây. */
const URGENT_SECONDS = 5 * 60;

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
 * ghi ngay vào store — không có nút Lưu, không có trạng thái "đang lưu".
 *
 * ## Đồng hồ
 *
 * Mỗi lần mở đề: lưu độ lệch giờ "máy chủ" (`serverTime`) với giờ máy và đặt
 * lại `tick` cùng lúc — giữ `tick` cũ thì đồng hồ trễ tới 1 giây. Xem
 * `shared/utils/countdown.ts`.
 *
 * ## Luật nộp
 *
 * Nút Nộp khoá tới khi qua 2/3 thời gian (người dùng chốt 2026-09-30). Hết giờ
 * thì tự nộp, không hỏi, bỏ qua luật 2/3.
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
  ],
  templateUrl: './test-player.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestPlayer {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);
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

  readonly urgent = computed(() => (this.remaining() ?? Infinity) <= URGENT_SECONDS);

  /** Rỗng = nộp được. */
  readonly submitHint = computed(() => {
    const now = this.now();
    const info = this.info();
    if (now === null || !info) return '';
    const wait = secondsUntilSubmit(info.startTime, info.duration, now);
    return wait ? `Chỉ nộp được sau 2/3 thời gian — còn ${formatWait(wait)}` : '';
  });

  constructor() {
    this.start();

    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.tick.set(Date.now()));

    effect(() => {
      if (this.remaining() === 0 && !this.submitted) void this.submit(true);
    });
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
    // `?.` thứ hai: jsdom (unit test) không có `scrollIntoView` — trình duyệt có.
    document
      .getElementById(`question-${stepId}`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }

  choose(stepId: string, optionId: string): void {
    if (this.submitted) return;
    this.store.answer(stepId, optionId);
    this.refresh();
  }

  /** Chọn Đúng/Sai cho một ý của câu TrueFalse. */
  chooseTrueFalse(stepId: string, statementId: string, value: boolean): void {
    if (this.submitted) return;
    this.store.answerTrueFalse(stepId, statementId, value);
    this.refresh();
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
   * Chưa hết giờ: mở pop-up xác nhận (`submit-confirm-modal`); bấm "Nộp bài"
   * trong pop-up mới gọi `confirmSubmit()`.
   */
  submit(timeUp = false): void {
    if (this.submitted) return;
    if (!timeUp) {
      const hint = this.submitHint();
      if (hint) {
        this.notify.warning(hint);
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

  /** Dùng bởi `leavePlayerGuard`: đã nộp (hoặc không có đề) thì đi luôn, chưa thì hỏi. */
  async canLeave(): Promise<boolean> {
    if (this.submitted || !this.info()) return true;
    return this.dialog.confirm({
      heading: 'Thoát khi chưa nộp bài?',
      description:
        'Đáp án đã chọn vẫn được lưu và đồng hồ vẫn chạy. Bạn làm tiếp được từ danh sách đề.',
      confirmText: 'Thoát',
      cancelText: 'Làm tiếp',
      tone: 'warning',
    });
  }
}
