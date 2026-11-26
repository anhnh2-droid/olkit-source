import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_alt_arrow_left_linear,
  solar_chart_square_bold,
  solar_cup_star_bold,
} from '@edmicro/olkit-icons/solar';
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

/**
 * Màn kết quả tổng quan (SC05) — `/onluyenv4/self-study/tests/:testId/result`.
 * Tài liệu: `docs/pages/self-study-tests.md`, spec `docs/pages/exam-stitch-spec.md`.
 *
 * Thiết kế Stitch, biến thể pháo hoa (Q2) cho CẢ đề nhiều phần lẫn 1 phần:
 * nền gradient xanh nhạt + mây/sao/sóng (file nen.html user gửi
 * 2026-11-25, thay nền cũ) + pháo hoa 4 góc + căn giữa dọc (md), màu
 * Duolingo hardcode (Q3 — CHỈ màn này, ngoài token DS), nút 3D (Q18 —
 * `<button>` thường vì `ol-button`
 * không có biến thể 3D), bảng theo phần:
 * cột Tổng số câu + chỉ số điểm "x/y" cuối thanh (exam-check 2026-11-25,
 * bỏ cột Điểm), câu động viên + mascot theo 5 mức điểm (Q17, user duyệt
 * 2026-11-25). Mascot `result-mascot-*.webp` (5 tâm trạng, thay
 * `result-mascot.svg` cố định), KHÔNG còn vòng tròn trắng sau mascot
 * (2026-11-23); mascot + pháo hoa + confetti chuyển động bằng CSS
 * keyframes trong `test-result-overview.css` (tôn trọng
 * `prefers-reduced-motion`).
 *
 * Hàng điểm + 4 box thống kê theo ảnh user gửi (2026-11-26): header trong
 * suốt, không sticky (bỏ dải trắng); "Điểm của bạn" + điểm lớn (dấu phẩy,
 * 2 thập phân — `fmtScore`) + kẻ mỏng dưới hàng; 4 box pastel (màu lấy mẫu
 * từ ảnh), nhãn "Bỏ qua" thay "Chưa làm" (đảo Q12 — CHỈ 4 box này; bảng
 * theo phần vẫn giữ "Chưa làm").
 *
 * Kết quả đọc từ snapshot `TestSessionStore.result()` — chỉ có khi vừa nộp
 * trong phiên này. Vào thẳng link hoặc tải lại trang thì snapshot mất, màn
 * báo rõ "Chưa có kết quả" thay vì vẽ số liệu rỗng.
 *
 * Tên đề hiển thị trong header (chuyển từ dưới mascot lên, 2026-11-25);
 * header trong suốt, không sticky (bỏ dải trắng, 2026-11-26); khi chưa có
 * kết quả thì header giữ "Hoàn thành bài kiểm tra".
 *
 * "Làm lại": mở pop-up xác nhận (Stitch SC05, Q11); bấm "Làm lại" trong
 * pop-up thì mở lại modal hướng dẫn (SC01); bấm "Bắt đầu" thì vào màn làm
 * bài với phiên mới (phiên cũ đã đóng lúc nộp nên `store.start()` tạo phiên
 * mới).
 */
@Component({
  selector: 'app-test-result-overview',
  standalone: true,
  imports: [
    PageState,
    OlIcon,
    TestGuideModal,
    ExamConfirmModal,
  ],
  providers: [
    provideOlIcons({
      solar_alt_arrow_left_linear,
      solar_chart_square_bold,
      solar_cup_star_bold,
    }),
  ],
  templateUrl: './test-result-overview.html',
  styleUrl: './test-result-overview.css',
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
  /** Pop-up xác nhận làm lại (Stitch SC05, Q11). */
  readonly redoOpen = signal<boolean>(false);

  /** Điểm thang 10 — vd 8.0. */
  protected readonly score10 = computed(() => {
    const r = this.result();
    return r && r.totalPoints ? (r.earnedPoints / r.totalPoints) * 10 : 0;
  });

  /**
   * Câu động viên + mascot theo điểm (Q17 — 5 mức, user duyệt 2026-11-25,
   * thay 3 mức 2026-11-23): [0,5) cú buồn · [5,7) cú mỉm cười ·
   * [7,8) cú vui vẻ · [8,9) cú hào hứng · [9,10] cú ăn mừng đội vương
   * miện/cầm cúp. Ngưỡng theo đúng user viết (0-5; 5-7; 7-8; 8-9; 9-10),
   * điểm = điểm tổng hiển thị (earned/total × 10, 1 thập phân).
   */
  protected readonly motivation = computed(() => {
    const s = this.score10();
    if (s >= 9) return 'Hoàn hảo! Không gì có thể ngăn bạn!';
    if (s >= 8) return 'Xuất sắc! Bạn làm rất tốt!';
    if (s >= 7) return 'Giỏi lắm! Bạn đang tiến bộ rất nhanh!';
    if (s >= 5) return 'Tốt lắm! Cố thêm một chút nữa nhé!';
    return 'Cố gắng thêm ở lần sau nhé!';
  });

  /** Mascot theo cùng 5 mức điểm với `motivation()` (ảnh WebP 512px). */
  protected readonly mascotSrc = computed(() => {
    const s = this.score10();
    const base = 'assets/images/onluyenv4/result-mascot-';
    if (s >= 9) return `${base}celebrate.webp`;
    if (s >= 8) return `${base}excited.webp`;
    if (s >= 7) return `${base}happy.webp`;
    if (s >= 5) return `${base}smile.webp`;
    return `${base}sad.webp`;
  });

  /** Điểm tổng hiển thị — dấu phẩy thập phân, 2 chữ số ("6,75", user 2026-11-26). */
  protected fmtScore(): string {
    return this.score10().toFixed(2).replace('.', ',');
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

  /** Số nguyên giữ nguyên, số lẻ giữ 1 chữ số thập phân. */
  protected fmt1(v: number): string {
    return Number.isInteger(v) ? `${v}` : v.toFixed(1);
  }
}
