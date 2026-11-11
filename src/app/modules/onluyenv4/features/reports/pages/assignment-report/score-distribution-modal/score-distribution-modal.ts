import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { OlModal } from '@edmicro/olkit/modal';
import type {
  AssignmentReportRow,
  ReportAttempt,
} from '../../../../../shared/models/assignment-report.types';
import { scoreDistribution } from '../../../../../shared/utils/assignment-report-stats';
import { scoreText } from '../../../../../shared/utils/assignment-report-format';

/** Chiều cao vùng cột của Figma `375:2627` (px). */
const BAR_AREA = 200;

/**
 * Popup Phổ điểm của một bài — Figma `375:2600`.
 *
 * Quy tắc (ghi chú Figma `442:27207`): lần nộp gần nhất; lần đó chưa chấm xong
 * thì chưa đưa vào phổ; chưa nộp không quy thành 0; đã chấm 0 điểm vẫn vào cột
 * 0–1; Điểm TB = tổng điểm trong phổ ÷ số học sinh tương ứng. Mười cột nửa mở
 * `[i, i+1)`, riêng cột 9–10 gồm cả điểm 10.
 *
 * Cột cao theo tỉ lệ với cột đông nhất. Mỗi cột có `aria-label` đủ khoảng và
 * số học sinh — trình đọc màn hình không phải đoán từ chiều cao.
 */
@Component({
  selector: 'app-score-distribution-modal',
  standalone: true,
  imports: [OlModal],
  templateUrl: './score-distribution-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreDistributionModal {
  readonly isOpen = model(false);
  readonly row = input<AssignmentReportRow | null>(null);
  readonly attempts = input.required<readonly ReportAttempt[]>();

  readonly dist = computed(() => {
    const r = this.row();
    return r ? scoreDistribution(r.assignment, this.attempts()) : null;
  });

  readonly bars = computed(() => {
    const d = this.dist();
    if (!d) return [];
    const max = Math.max(1, ...d.bins.map((b) => b.count));
    return d.bins.map((b, i) => ({
      ...b,
      height: b.count ? Math.max(28, Math.round((b.count / max) * BAR_AREA)) : 0,
      aria: `${i === 9 ? 'Từ 9 đến 10 điểm' : `Từ ${i} đến dưới ${i + 1} điểm`}: ${b.count} học sinh`,
    }));
  });

  readonly average = computed(() => scoreText(this.dist()?.averageScore ?? null));

  /** "29 bài làm có điểm · lần làm gần nhất · chưa tính 3 bài chưa chấm". */
  readonly summary = computed(() => {
    const d = this.dist();
    if (!d) return '';
    const parts = [`${d.scoredCount} bài làm có điểm`, 'lần làm gần nhất'];
    parts.push(
      d.pendingCount ? `chưa tính ${d.pendingCount} bài chưa chấm` : 'chưa tính bài chưa chấm',
    );
    return parts.join(' · ');
  });
}
