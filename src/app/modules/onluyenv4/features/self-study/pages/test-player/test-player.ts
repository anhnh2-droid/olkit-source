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
} from '../../../../shared/models/test.types';
import { DialogService } from '../../../../core/services/dialog.service';
import { HeaderContentDirective } from '../../../../shared/directives/header-content.directive';
import { NotifyService } from '../../../../core/services/notify.service';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { PlayerHeader } from './player-header/player-header';
import { QuestionNavigator } from './question-navigator/question-navigator';
import { QuestionView } from './question-view/question-view';
import { ReportDraft, ReportQuestionModal } from './report-question-modal/report-question-modal';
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
 * Phiên làm bài ở `TestSessionStore` (đồng bộ, trong bộ nhớ). Chọn đáp án là
 * ghi ngay vào store — không có nút Lưu, không có trạng thái "đang lưu".
 *
 * ## Đồng hồ
 *
 * Mỗi lần nhận câu: lưu độ lệch giờ "máy chủ" (`serverTime`) với giờ máy và
 * đặt lại `tick` cùng lúc — giữ `tick` cũ thì đồng hồ trễ tới 1 giây. Xem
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
    ReportQuestionModal,
    HeaderContentDirective,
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
  readonly question = signal<QuestionDetail | null>(null);

  readonly reportOpen = signal<boolean>(false);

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
    const q = this.question();
    return now === null || !q ? null : remainingSeconds(q.endTimeByTest, now);
  });

  readonly clock = computed(() => {
    const r = this.remaining();
    return r === null ? '--:--:--' : formatClock(r);
  });

  /** Số câu đã trả lời / tổng — thanh tiến trình trên header. */
  readonly answeredCount = computed(
    () => this.questions().filter((s) => ANSWERED.has(s.status)).length,
  );
  readonly totalCount = computed(() => this.questions().length);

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

  readonly flagged = computed(() => {
    const q = this.question();
    const item = q && this.questions().find((s) => s.stepId === q.stepId);
    return !!item && FLAGGED.has(item.status);
  });

  readonly selectedId = computed(() => this.question()?.userOptionId[0] ?? '');

  constructor() {
    this.start();

    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.tick.set(Date.now()));

    effect(() => {
      if (this.remaining() === 0 && !this.submitted) void this.submit(true);
    });
  }

  // ── Mở đề, mở câu ────────────────────────────────────────────────────

  private start(): void {
    try {
      const info = this.store.start(this.testId);
      this.info.set(info);
      this.refreshNavigator();
      this.open(info.currentIdQuestion);
    } catch {
      this.info.set(null);
    }
  }

  private open(stepId: string): void {
    const q = this.store.question(this.testId, stepId);
    const nowMs = Date.now();
    this.question.set(q);
    this.offset.set(clockOffset(q.serverTime, nowMs));
    this.tick.set(nowMs);
  }

  private refreshNavigator(): void {
    this.questions.set(this.store.navigator(this.testId));
  }

  // ── Thao tác ─────────────────────────────────────────────────────────

  goTo(stepId: string): void {
    if (stepId && stepId !== this.question()?.stepId) this.open(stepId);
  }

  goBy(delta: number): void {
    const q = this.question();
    const target = q && this.questions()[q.stepIndex + delta];
    if (target) this.goTo(target.stepId);
  }

  choose(optionId: string): void {
    const q = this.question();
    if (!q || this.submitted) return;
    this.store.answer(q.stepId, optionId);
    this.question.set({ ...q, userOptionId: [optionId] });
    this.refreshNavigator();
  }

  toggleFlag(): void {
    const q = this.question();
    if (!q) return;
    this.store.toggleFlag(q.stepId);
    this.refreshNavigator();
  }

  sendReport(draft: ReportDraft): void {
    const q = this.question();
    if (!q) return;
    this.store.report({ ...draft, stepId: q.stepId, numberQuestion: q.numberQuestion });
    this.reportOpen.set(false);
    this.notify.success('Đã gửi báo lỗi. Cảm ơn bạn!');
  }

  /** Nộp bài. `timeUp` = hết giờ: không hỏi, không xét luật 2/3. */
  async submit(timeUp = false): Promise<void> {
    if (this.submitted) return;
    if (!timeUp) {
      const hint = this.submitHint();
      if (hint) {
        this.notify.warning(hint);
        return;
      }
      const answered = this.answeredCount();
      const total = this.totalCount();
      const ok = await this.dialog.confirm({
        heading: 'Nộp bài?',
        description:
          answered < total
            ? `Bạn mới làm ${answered}/${total} câu. Nộp rồi thì không sửa được nữa.`
            : 'Nộp rồi thì không sửa được nữa.',
        confirmText: 'Nộp bài',
        tone: 'warning',
      });
      if (!ok) return;
    }

    this.submitted = true;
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
