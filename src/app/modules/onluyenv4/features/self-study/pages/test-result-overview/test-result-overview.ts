import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AnswerType,
  type QuestionDetail,
  type ReviewCellStatus,
  type TestResult as TestResultData,
} from '../../../../shared/models/test.types';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { TestGuideModal } from '../tests/test-guide-modal/test-guide-modal';
import { ExamConfirmModal } from '../../components/exam-confirm-modal/exam-confirm-modal';
import { TestSessionStore } from '../../../../core/services/test-session.store';
import { WavingOwl } from './waving-owl';

/**
 * Màn kết quả tổng quan (SC05) — `/onluyenv4/self-study/tests/:testId/result`.
 * Tài liệu: `docs/pages/self-study-tests.md`, spec `docs/pages/exam-stitch-spec.md`.
 *
 * Thiết kế theo file `index.html` user gửi 2026-11-26 (trạng thái CUỐI sau
 * khi xếp chồng các lớp CSS trong file — lớp sau ghi đè lớp trước):
 * - Nền trời gradient + mây/sao/sóng giữ từ file `nen.html` (2026-11-25),
 *   sóng đổi sang cao 220px, viewBox 1440×220 theo file mới.
 * - Topbar trong suốt, không viền, không sticky; "Thoát" (icon X + chữ,
 *   màu brand, đậm 15px) trái; tên đề h1 căn giữa 15px màu brand.
 * - Thẻ chính trắng bo 32px (24px mobile), mascot trồi lên khỏi đỉnh thẻ
 *   (head margin-top −96px); mascot là **cú vẫy tay vẽ trên canvas**
 *   (file `cu-vay-tay_-_Copy_-_Copy.html` user gửi 2026-11-26, port trong
 *   `waving-owl.ts` — cánh vẫy + chớp mắt + đồng tử, nền trong suốt để lộ
 *   gradient trời) — MỘT mascot duy nhất cho mọi mức điểm, thay SVG inline
 *   cũ (bỏ hop CSS 2.4s) và 5 mascot WebP tâm trạng (file WebP giữ lại
 *   trong repo, không tham chiếu ở đây nữa).
 * - Câu động viên `.cheer` theo mốc sao (4 câu, mảng CHEERS): ≥8 (3 sao),
 *   ≥6.5 (2 sao), ≥5 (1 sao), <5 (0 sao) — thay 5 câu 5 mức cũ.
 * - Hàng điểm: nhãn Baloo 2 22px #5b6386 + cúp 44×44 #fff6d6/#e0a100;
 *   điểm 48px weight 800, **màu đổi theo mốc** (≥8 #007a55, ≥6.5 #2b4182,
 *   ≥5 #b87a00, <5 #ec003f); "/ 10" 20px #6b7280; định dạng vi-VN tối đa
 *   2 thập phân, không giữ số 0 cuối ("8", "6,5", "5,83") — thay
 *   `toFixed(2)` cũ; điểm đếm tăng 1000ms.
 * - 4 box pastel (nền `var(--sb)`, cạnh dưới đặc `0 4px 0 var(--sh)`):
 *   nhãn trên + icon tròn + số dưới, hiện so le; số đếm tăng 700ms.
 * - Bảng: KHÔNG tiêu đề, cột **Phần thi | Đúng | Sai | Bỏ qua** (bỏ cột
 *   "Tổng số câu"); ô đầu: tên phần (190px) + thanh tiến độ (#a9bdf5) +
 *   điểm "x/y"; mobile thead ẩn, hàng thành grid, ô số kèm nhãn `data-l`.
 * - Nút pill 52px 3D (brand `#2b4182` bóng `#203165`, secondary trắng viền
 *   `#e5e7eb`); mobile actions sticky đáy.
 * - Confetti canvas fixed, **chỉ bắn 160 mảnh khi điểm ≥8** (3 sao), từ
 *   giữa stage. KHÔNG còn pháo hoa SVG 4 góc + 2 dải confetti trang trí
 *   (file ẩn `.burst{display:none}`; các phần chỉ có trong CSS mà không
 *   có trong HTML body của file — sticker, tag-pill, peek mascot, nút demo
 *   switcher — KHÔNG implement).
 * - Animation: enter (thẻ), rise so le (4 box), fadeIn so le (hàng bảng),
 *   countUp (điểm + số liệu), drift/twinkle (nền trời), vẫy cánh + chớp
 *   mắt + đồng tử (mascot canvas — vòng lặp rAF, tạm dừng khi khuất màn
 *   hình). Reduced-motion: animation/transition none, box/hàng ép hiện,
 *   số gán thẳng giá trị cuối, không confetti, mascot vẽ 1 frame tĩnh.
 * - Font Baloo 2 cho nhãn điểm (fallback Inter) — nạp trong
 *   `src/index.html` cùng link Google Fonts với Inter.
 *
 * Kết quả đọc từ snapshot `TestSessionStore.result()` — chỉ có khi vừa nộp
 * trong phiên này. Vào thẳng link hoặc tải lại trang thì snapshot mất, màn
 * báo rõ "Chưa có kết quả" thay vì vẽ số liệu rỗng.
 *
 * "Làm lại": mở pop-up xác nhận (Stitch SC05, Q11); bấm "Làm lại" trong
 * pop-up thì mở lại modal hướng dẫn (SC01); bấm "Bắt đầu" thì vào màn làm
 * bài với phiên mới (phiên cũ đã đóng lúc nộp nên `store.start()` tạo phiên
 * mới). Component KHÔNG có trạng thái loading (kết quả đọc đồng bộ từ
 * store) nên khối loading trong file thiết kế không có gì để map.
 */

interface ConfettiPart {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  c: string;
  a: number;
  va: number;
  life: number;
}

/** Câu động viên theo số sao (file index.html, CHEER[stars]): 0–3 sao. */
const CHEERS = [
  'Đây chỉ là bài luyện, sai ở đây để vững hơn khi thi thật nhé!',
  'Nền tảng đã có, xem lại câu sai là lần sau lên điểm ngay!',
  'Bạn đang tiến bộ rõ, cố thêm chút nữa là chạm mốc 8 điểm!',
  'Phong độ tuyệt vời, giữ vững nhịp này nhé!',
];

/** Màu confetti (file index.html: vàng/brand/xanh lá/cam/brand-300). */
const CONFETTI_COLORS = ['#ffc022', '#2b4182', '#009966', '#ff8a4c', '#a3baff'];

@Component({
  selector: 'app-test-result-overview',
  standalone: true,
  imports: [PageState, TestGuideModal, ExamConfirmModal],
  templateUrl: './test-result-overview.html',
  styleUrl: './test-result-overview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResultOverview implements AfterViewInit, OnDestroy {
  private readonly store = inject(TestSessionStore);
  private readonly router = inject(Router);
  private readonly testId = inject(ActivatedRoute).snapshot.paramMap.get('testId') ?? '';

  @ViewChild('confettiCanvas')
  private readonly confettiCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('owlCanvas')
  private readonly owlCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('stage') private readonly stage?: ElementRef<HTMLElement>;

  /** `null` = chưa nộp trong phiên này. */
  readonly result = signal<TestResultData | null>(null);
  /** Modal hướng dẫn khi bấm "Làm lại". */
  readonly guideOpen = signal<boolean>(false);
  /** Pop-up xác nhận làm lại (Stitch SC05, Q11). */
  readonly redoOpen = signal<boolean>(false);

  /** Giá trị đang hiển thị (đếm tăng từ 0) — chạy sau view init. */
  protected readonly animScore = signal(0);
  protected readonly animCorrect = signal(0);
  protected readonly animWrong = signal(0);
  protected readonly animSkip = signal(0);
  protected readonly animMinutes = signal(0);
  /** Thanh tiến độ bảng: bật sau 900ms để transition width chạy từ 0. */
  protected readonly barsShown = signal(false);

  private timers: ReturnType<typeof setTimeout>[] = [];
  private rafIds: number[] = [];
  private confettiRaf: number | null = null;
  private confettiParts: ConfettiPart[] = [];
  /** Mascot cú vẫy tay (canvas) — dừng trong `ngOnDestroy`. */
  private owl?: WavingOwl;

  /** Điểm thang 10 — vd 8.0. */
  protected readonly score10 = computed(() => {
    const r = this.result();
    return r && r.totalPoints ? (r.earnedPoints / r.totalPoints) * 10 : 0;
  });

  /** Số sao theo điểm (file index.html, TONES): ≥8 → 3, ≥6.5 → 2, ≥5 → 1, <5 → 0. */
  protected readonly stars = computed(() => {
    const s = this.score10();
    if (s >= 8) return 3;
    if (s >= 6.5) return 2;
    if (s >= 5) return 1;
    return 0;
  });

  /** Câu động viên theo số sao (4 câu — thay 5 câu 5 mức cũ). */
  protected readonly cheer = computed(() => CHEERS[this.stars()]);

  /** Màu điểm theo mốc (file index.html, TONES): ≥8 xanh lá, ≥6.5 brand, ≥5 vàng, <5 đỏ. */
  protected readonly scoreColor = computed(() => {
    const s = this.score10();
    if (s >= 8) return '#007a55';
    if (s >= 6.5) return '#2b4182';
    if (s >= 5) return '#b87a00';
    return '#ec003f';
  });

  /**
   * Số hiển thị — `toLocaleString("vi-VN", {maximumFractionDigits: 2})`
   * theo file thiết kế: dấu phẩy, tối đa 2 thập phân, KHÔNG giữ số 0 cuối
   * ("8", "6,5", "5,83") — thay `toFixed(2)` cũ.
   */
  protected fmtNum(v: number): string {
    return v.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  }

  /** Điểm tổng hiển thị — cùng luật fmtNum. */
  protected fmtScore(): string {
    return this.fmtNum(this.score10());
  }

  /** Mô tả pop-up xác nhận làm lại — điểm hiện tại điền từ data thật. */
  protected readonly redoDescription = computed(
    () =>
      `Kết quả hiện tại (${this.fmtScore()} / 10) sẽ bị xóa. Hệ thống chỉ lưu kết quả của lần làm gần nhất.`,
  );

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
        totalQuestions: items.length,
        /** % làm đúng cho thanh tỉ lệ — giữ số thực, template bind trực tiếp. */
        barPercent: total ? (earned / total) * 100 : 0,
      };
    });
  });

  constructor() {
    this.result.set(this.store.result(this.testId));
  }

  ngAfterViewInit(): void {
    if (!this.result()) return;
    // Mascot cú vẫy tay (canvas): chạy vòng lặp animation; reduced-motion
    // thì `WavingOwl` tự vẽ 1 frame tĩnh, không chạy vòng lặp.
    const canvas = this.owlCanvas?.nativeElement;
    if (canvas) {
      this.owl = new WavingOwl(canvas, { reducedMotion: this.reducedMotion });
      this.owl.start();
    }
    // Điểm đếm tăng 1000ms (file: countUp(score, total, 1000, .25)).
    this.animateNumber((v) => this.animScore.set(v), this.score10(), 1000, 0, 0.25);
    // 4 box: hiện so le (CSS) + số đếm tăng 700ms sau 650ms (file).
    this.animateNumber((v) => this.animCorrect.set(v), this.counts().correct, 700, 650, 1);
    this.animateNumber((v) => this.animWrong.set(v), this.counts().wrong, 700, 650, 1);
    this.animateNumber((v) => this.animSkip.set(v), this.counts().unanswered, 700, 650, 1);
    this.animateNumber((v) => this.animMinutes.set(v), this.minutes(), 700, 650, 1);
    // Thanh tiến độ: bật sau 900ms để transition width chạy từ 0 (file:
    // hàng bảng hiện ở 900+i*120ms rồi mới set width).
    this.timers.push(setTimeout(() => this.barsShown.set(true), 900));
    // Confetti: chỉ khi 3 sao (điểm ≥8), bắn sau 700ms (file).
    if (this.stars() === 3) {
      this.timers.push(setTimeout(() => this.fireConfetti(), 700));
    }
  }

  ngOnDestroy(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.rafIds.forEach((id) => cancelAnimationFrame(id));
    this.rafIds = [];
    if (this.confettiRaf !== null) cancelAnimationFrame(this.confettiRaf);
    this.confettiRaf = null;
    this.confettiParts = [];
    this.owl?.destroy();
    this.owl = undefined;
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

  /** Làm lại: mở pop-up xác nhận trước (Stitch SC05, Q11). */
  redo(): void {
    this.redoOpen.set(true);
  }

  /** Bấm "Làm lại" trong pop-up xác nhận: đóng pop-up, mở modal hướng dẫn. */
  confirmRedo(): void {
    this.redoOpen.set(false);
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

  /** `prefers-reduced-motion: reduce` — theo pattern `onboarding-modal.ts`. */
  private get reducedMotion(): boolean {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /**
   * Đếm tăng một số từ 0 lên `to` trong `duration` ms (ease-out cubic,
   * theo `countUp` trong file thiết kế). `step` làm tròn giá trị từng
   * khung (điểm: 0.25; số đếm: 1). Reduced-motion thì gán thẳng giá trị
   * cuối (file: `countUp` trả ngay `fmt(to)` khi reduce).
   */
  private animateNumber(
    set: (v: number) => void,
    to: number,
    duration: number,
    delay = 0,
    step = 1,
  ): void {
    if (this.reducedMotion || typeof requestAnimationFrame !== 'function') {
      set(to);
      return;
    }
    const round = (v: number): number => Math.round(v / step) * step;
    this.timers.push(
      setTimeout(() => {
        const start = performance.now();
        const tick = (now: number): void => {
          const k = Math.min(1, (now - start) / duration);
          const e = 1 - Math.pow(1 - k, 3);
          // Khung cuối gán đúng `to` (không làm tròn): điểm thật có thể
          // không phải bội số của step (vd 0,4166… → "0,42", không phải "0,5").
          set(k >= 1 ? to : round(to * e));
          if (k < 1) {
            this.rafIds.push(requestAnimationFrame(tick));
          }
        };
        this.rafIds.push(requestAnimationFrame(tick));
      }, delay),
    );
  }

  /**
   * Confetti canvas (file index.html): 160 mảnh, bắn từ giữa stage, màu
   * vàng/brand/xanh lá/cam/brand-300; chỉ gọi khi điểm ≥8. Reduced-motion
   * thì không bắn. Guard `getContext('2d')` null (jsdom trong unit test).
   */
  private fireConfetti(): void {
    if (this.reducedMotion) return;
    const canvas = this.confettiCanvas?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const resize = (): void => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    this.timers.push(
      setTimeout(() => window.removeEventListener('resize', resize), 8000),
    );
    const box = this.stage?.nativeElement.getBoundingClientRect();
    const originX = box ? box.left + box.width / 2 : window.innerWidth / 2;
    const originY = box ? box.top + 80 : 200;
    for (let i = 0; i < 160; i++) {
      this.confettiParts.push({
        x: originX + (Math.random() - 0.5) * 160,
        y: originY,
        vx: (Math.random() - 0.5) * 16,
        vy: -Math.random() * 13 - 4,
        r: Math.random() * 6 + 4,
        c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        a: Math.random() * 6,
        va: (Math.random() - 0.5) * 0.3,
        life: 1,
      });
    }
    const loop = (): void => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      this.confettiParts.forEach((p) => {
        p.vy += 0.35;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        p.life -= 0.007;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      });
      this.confettiParts = this.confettiParts.filter(
        (p) => p.life > 0 && p.y < canvas.height + 20,
      );
      if (this.confettiParts.length) {
        this.confettiRaf = requestAnimationFrame(loop);
      } else {
        this.confettiRaf = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    this.confettiRaf = requestAnimationFrame(loop);
  }
}
