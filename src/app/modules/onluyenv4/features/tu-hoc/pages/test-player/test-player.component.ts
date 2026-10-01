import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, interval, switchMap } from 'rxjs';
import { OlSkeleton } from '@edmicro/olkit';
import { QuestionDetail, SidebarQuestion, StepStatus, TestInfo } from '../../../../data/api.types';
import { DialogService } from '../../../../core/services/dialog.service';
import { LoadingService } from '../../../../core/services/loading.service';
import { NotifyService } from '../../../../core/services/notify.service';
import {
  PageState,
  PageStateComponent,
} from '../../../../shared/components/page-state/page-state.component';
import {
  PlayerHeaderComponent,
  SaveState,
} from '../../components/player-header/player-header.component';
import { QuestionNavigatorComponent } from '../../components/question-navigator/question-navigator.component';
import { QuestionViewComponent } from '../../components/question-view/question-view.component';
import {
  ReportDraft,
  ReportQuestionModalComponent,
} from '../../components/report-question-modal/report-question-modal.component';
import {
  clockOffset,
  formatClock,
  formatWait,
  remainingSeconds,
  secondsUntilSubmit,
  serverNow,
} from '../../services/countdown';
import { TestPlayerService } from '../../services/test-player.service';

const FLAGGED = new Set([StepStatus.ReviewLater, StepStatus.DoingAndReviewLater]);

/** Còn dưới ngưỡng này thì đồng hồ đổi màu cảnh báo, giây. */
const URGENT_SECONDS = 5 * 60;

/**
 * Làm bài — `/onluyenv4/tu-hoc/kiem-tra/lam-bai/:testId`. Figma `431:3607`.
 * Tài liệu: `docs/pages/tu-hoc-kiem-tra.md`.
 *
 * ## Giờ lấy từ máy chủ
 *
 * Mỗi lần nhận câu, API trả `serverTime` + `endTimeByTest`. Lưu độ lệch với
 * giờ máy một lần, rồi mỗi giây tính lại — xem `countdown.ts`.
 *
 * ## Chọn đáp án là gửi ngay
 *
 * Không có nút Lưu. Giao diện đổi NGAY (lạc quan), lỗi mạng thì hoàn về đáp án
 * cũ và báo lỗi — không để học sinh tưởng đã lưu.
 *
 * ## Hết giờ tự nộp
 *
 * Đồng hồ về 0 thì nộp không hỏi, đúng luật #4 trong modal hướng dẫn.
 */
@Component({
  selector: 'app-test-player',
  standalone: true,
  imports: [
    OlSkeleton,
    PageStateComponent,
    PlayerHeaderComponent,
    QuestionNavigatorComponent,
    QuestionViewComponent,
    ReportQuestionModalComponent,
  ],
  templateUrl: './test-player.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestPlayerComponent {
  private readonly api = inject(TestPlayerService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);
  private readonly loading = inject(LoadingService);
  private readonly notify = inject(NotifyService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly testId = this.route.snapshot.paramMap.get('testId') ?? '';

  readonly info = signal<TestInfo | null>(null);
  readonly startState = signal<PageState>('loading');
  readonly questions = signal<SidebarQuestion[]>([]);
  readonly question = signal<QuestionDetail | null>(null);
  readonly questionState = signal<PageState>('loading');
  readonly saveState = signal<SaveState>('idle');

  readonly reportOpen = signal<boolean>(false);
  readonly reportSending = signal<boolean>(false);

  /** Đã nộp (hoặc đang nộp) — chặn nộp hai lần và cho rời trang không hỏi. */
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

  /** Mở câu: đẩy `stepId` vào đây, `switchMap` bỏ phản hồi của câu cũ. */
  private readonly open$ = new Subject<string>();

  constructor() {
    this.start();
    this.watchQuestion();

    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.tick.set(Date.now()));

    effect(() => {
      if (this.remaining() === 0 && !this.submitted) void this.submit(true);
    });
  }

  // ── Nạp ──────────────────────────────────────────────────────────────

  start(): void {
    this.startState.set('loading');
    this.api
      .start(this.testId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (info) => {
          this.info.set(info);
          this.startState.set('ready');
          this.refreshNavigator();
          this.goTo(info.currentIdQuestion);
        },
        error: () => this.startState.set('error'),
      });
  }

  private watchQuestion(): void {
    this.open$
      .pipe(
        switchMap((stepId) => {
          this.questionState.set('loading');
          return this.api.getQuestion(this.testId, stepId);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (q) => {
          this.question.set(q);
          // Đặt lại `tick` cùng lúc: giữ giá trị cũ thì đồng hồ tính theo mốc trước
          // khi câu về, lệch tới 1 giây cho tới nhịp `interval` kế tiếp.
          const nowMs = Date.now();
          this.offset.set(clockOffset(q.serverTime, nowMs));
          this.tick.set(nowMs);
          this.questionState.set('ready');
        },
        error: () => this.questionState.set('error'),
      });
  }

  private refreshNavigator(): void {
    this.api
      .getNavigator(this.testId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((qs) => this.questions.set(qs));
  }

  // ── Thao tác ─────────────────────────────────────────────────────────

  goTo(stepId: string): void {
    if (stepId && stepId !== this.question()?.stepId) this.open$.next(stepId);
  }

  goBy(delta: number): void {
    const q = this.question();
    const target = q && this.questions()[q.stepIndex + delta];
    if (target) this.goTo(target.stepId);
  }

  retryQuestion(): void {
    const current = this.question()?.stepId ?? this.info()?.currentIdQuestion;
    if (current) this.open$.next(current);
  }

  choose(optionId: string): void {
    const q = this.question();
    if (!q || this.submitted) return;
    const previous = q.userOptionId;
    this.question.set({ ...q, userOptionId: [optionId] });
    this.patchStatus(q.stepId, (s) =>
      FLAGGED.has(s) ? StepStatus.DoingAndReviewLater : StepStatus.Doing,
    );
    this.saveState.set('saving');
    this.api
      .answer({ stepId: q.stepId, dataOptionId: [optionId], isSkip: false })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.saveState.set('saved'),
        error: () => {
          // Hoàn về đáp án cũ — không để học sinh tưởng đã lưu.
          const current = this.question();
          if (current?.stepId === q.stepId)
            this.question.set({ ...current, userOptionId: previous });
          this.refreshNavigator();
          this.saveState.set('error');
          this.notify.error('Chưa lưu được đáp án. Kiểm tra mạng rồi chọn lại.');
        },
      });
  }

  toggleFlag(): void {
    const q = this.question();
    if (!q) return;
    this.api
      .toggleFlag(q.stepId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) =>
          this.patchStatus(q.stepId, (s) => {
            const answered = s === StepStatus.Doing || s === StepStatus.DoingAndReviewLater;
            if (res.status === 2)
              return answered ? StepStatus.DoingAndReviewLater : StepStatus.ReviewLater;
            return answered ? StepStatus.Doing : StepStatus.Todo;
          }),
        error: () => this.notify.error('Chưa đánh dấu được câu này. Thử lại sau.'),
      });
  }

  sendReport(draft: ReportDraft): void {
    const q = this.question();
    if (!q) return;
    this.reportSending.set(true);
    this.api
      .report({ ...draft, stepId: q.stepId, numberQuestion: q.numberQuestion })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.reportSending.set(false);
          this.reportOpen.set(false);
          this.notify.success('Đã gửi báo lỗi. Cảm ơn bạn!');
        },
        error: () => {
          this.reportSending.set(false);
          this.notify.error('Chưa gửi được báo lỗi. Thử lại sau.');
        },
      });
  }

  /**
   * Nộp bài. `timeUp` = hết giờ: không hỏi, không xét luật 2/3.
   */
  async submit(timeUp = false): Promise<void> {
    if (this.submitted) return;
    if (!timeUp) {
      const hint = this.submitHint();
      if (hint) {
        this.notify.warning(hint);
        return;
      }
      const answered = this.questions().filter(
        (s) => s.status === StepStatus.Doing || s.status === StepStatus.DoingAndReviewLater,
      ).length;
      const total = this.questions().length;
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
    this.loading.block('Đang nộp bài…');
    this.api
      .submit(this.testId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loading.unblock();
          if (timeUp) this.notify.info('Đã hết giờ, bài đã được nộp.');
          else this.notify.success('Đã nộp bài.');
          void this.router.navigate(['/onluyenv4/tu-hoc/kiem-tra/ket-qua', this.testId]);
        },
        error: () => {
          this.loading.unblock();
          this.submitted = false;
          this.notify.error('Chưa nộp được bài. Kiểm tra mạng rồi thử lại.');
        },
      });
  }

  /** Dùng bởi `leavePlayerGuard`: đã nộp thì đi luôn, chưa thì hỏi. */
  async canLeave(): Promise<boolean> {
    if (this.submitted || this.startState() !== 'ready') return true;
    return this.dialog.confirm({
      heading: 'Thoát khi chưa nộp bài?',
      description:
        'Đáp án đã chọn vẫn được lưu và đồng hồ vẫn chạy. Bạn làm tiếp được từ danh sách đề.',
      confirmText: 'Thoát',
      cancelText: 'Làm tiếp',
      tone: 'warning',
    });
  }

  private patchStatus(stepId: string, next: (s: StepStatus) => StepStatus): void {
    this.questions.update((qs) =>
      qs.map((s) => (s.stepId === stepId ? { ...s, status: next(s.status) } : s)),
    );
  }
}
