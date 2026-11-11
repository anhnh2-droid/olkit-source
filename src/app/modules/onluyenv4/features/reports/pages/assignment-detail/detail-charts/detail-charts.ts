import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type {
  AssignmentDetailRow,
  QuestionStat,
} from '../../../../../shared/models/assignment-report.types';

/** Bán kính + chu vi nửa vòng của đồng hồ Tỉ lệ nộp bài (SVG 200×110). */
const GAUGE_R = 80;
const GAUGE_LEN = Math.PI * GAUGE_R;

/** Bốn nhóm của biểu đồ theo câu — token DS (Figma dùng tím/xanh/hồng/đỏ ngoài token). */
const ANSWER_LEGEND = [
  { key: 'correct', label: 'Làm đúng', bar: 'bg-success' },
  { key: 'wrong', label: 'Làm sai', bar: 'bg-danger' },
  { key: 'partial', label: 'Đúng một phần', bar: 'bg-warning' },
  { key: 'skipped', label: 'Bỏ qua', bar: 'bg-neutral-tertiary' },
] as const;

/**
 * Ba biểu đồ dưới bảng của Chi tiết bài tập — Figma `211:2670`:
 * "Tỉ lệ làm đúng theo học sinh" (cột + đường TB), "Tỉ lệ nộp bài" (nửa vòng),
 * "Tỉ lệ đúng sai theo câu hỏi" (cột chồng 100 %).
 *
 * Quy tắc số liệu:
 * - Tỉ lệ đúng của một em = câu đúng ÷ tổng câu, lần nộp gần nhất; chưa nộp → "—"
 *   (không vẽ cột 0 %). Đường TB = TB các em ĐÃ NỘP (khác Figma 13 % tính cả chưa nộp là 0).
 * - Bài nộp tệp không có dữ liệu câu → hai biểu đồ theo câu hiện trạng thái trống,
 *   không sinh tỉ lệ giả.
 * Mỗi biểu đồ có câu tóm tắt cho trình đọc màn hình; cột có `aria-label` đủ số.
 */
@Component({
  selector: 'app-detail-charts',
  standalone: true,
  templateUrl: './detail-charts.html',
  host: { class: '@container block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailCharts {
  readonly rows = input.required<AssignmentDetailRow[]>();
  readonly questions = input.required<QuestionStat[]>();
  readonly submitted = input.required<number>();
  readonly assigned = input.required<number>();
  readonly submitPct = input<number | null>(null);
  readonly avgCorrect = input<number | null>(null);
  readonly hasQuestionData = input(true);

  readonly legend = ANSWER_LEGEND;
  readonly gaugeLen = GAUGE_LEN;
  /** Phần cung đã tô của nửa vòng. */
  readonly gaugeDash = computed(
    () => `${((this.submitPct() ?? 0) / 100) * GAUGE_LEN} ${GAUGE_LEN}`,
  );

  /** Hiện tên dưới cột khi lớp nhỏ; lớp đông chỉ còn cột (tên trong `aria-label` + tooltip). */
  readonly showNames = computed(() => this.rows().length <= 12);

  readonly studentBars = computed(() =>
    this.rows().map((r) => ({
      id: r.student.id,
      name: r.student.name,
      pct: r.correctPct,
      label: r.correctPct === null ? '—' : `${r.correctPct}%`,
      aria:
        r.correctPct === null
          ? `${r.student.name}: chưa có bài làm`
          : `${r.student.name}: làm đúng ${r.correctPct}%`,
    })),
  );

  readonly studentSummary = computed(() => {
    const done = this.studentBars().filter((b) => b.pct !== null);
    if (!done.length) return 'Chưa có học sinh nào nộp bài có dữ liệu câu.';
    const best = done.reduce((a, b) => ((b.pct ?? 0) > (a.pct ?? 0) ? b : a));
    return `${done.length} học sinh có bài làm, trung bình làm đúng ${this.avgCorrect()}%, cao nhất ${best.name} ${best.pct}%.`;
  });

  readonly questionBars = computed(() =>
    this.questions().map((q) => {
      const pct = (n: number) => (q.total ? (n / q.total) * 100 : 0);
      return {
        index: q.index,
        segments: ANSWER_LEGEND.map((l) => ({ ...l, pct: pct(q[l.key]), n: q[l.key] })).filter(
          (s) => s.n > 0,
        ),
        aria: `Câu ${q.index}: đúng ${q.correct}, sai ${q.wrong}, đúng một phần ${q.partial}, bỏ qua ${q.skipped} trên ${q.total} bài làm`,
      };
    }),
  );

  readonly questionTotal = computed(() => this.questions()[0]?.total ?? 0);
}
