import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon } from '@edmicro/olkit-icons';
import type {
  SortDirection,
  StudentReportRow,
  StudentSortKey,
} from '../../../../../shared/models/assignment-report.types';
import { sortStudentRows } from '../../../../../shared/utils/assignment-report-stats';
import { percentText, scoreText } from '../../../../../shared/utils/assignment-report-format';

type Tone = 'danger' | 'warning' | 'success' | 'none';

/** Lớp Tailwind tĩnh theo tông — không ghép class lúc chạy. */
const TONE_TEXT: Record<Tone, string> = {
  danger: 'text-fg-danger-strong',
  warning: 'text-fg-warning',
  success: 'text-fg-success-strong',
  none: 'text-body-subtle',
};
const TONE_BAR: Record<Tone, string> = {
  danger: 'bg-danger',
  warning: 'bg-warning',
  success: 'bg-success',
  none: 'bg-neutral-tertiary',
};

/** Ngưỡng màu của ghi chú Figma `618:1923`: < 50 đỏ · 50–79 vàng · ≥ 80 xanh lá. */
function toneOf(pct: number | null): Tone {
  if (pct === null) return 'none';
  if (pct < 50) return 'danger';
  if (pct < 80) return 'warning';
  return 'success';
}

/**
 * Bảng "Kết quả học tập học sinh · lớp …" — Figma `561:7688`.
 *
 * Nhiệm vụ = Đã nộp / Được giao; Hoàn thành = ⌊nộp ÷ giao × 100⌋ %; Điểm TB =
 * TB cộng các bài đã có điểm (thang 10). Mặc định sắp theo Hoàn thành tăng dần
 * (em cần chú ý lên đầu), bằng nhau thì tên A–Z, dòng "—" luôn cuối.
 * Khung hiện ~6 học sinh (đầu cột 40px + 6 dòng × 41px = 286px — người dùng 2026-11-10:
 * "để khoảng 6 bạn để thu hẹp bảng"), phần còn lại cuộn trong khung, đầu cột dính trên cùng.
 */
@Component({
  selector: 'app-student-progress',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './student-progress.html',
  host: { class: 'block h-full min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentProgress {
  readonly rows = input.required<StudentReportRow[]>();
  readonly className = input<string>('');

  readonly sortKey = signal<StudentSortKey>('completion');
  readonly sortDir = signal<SortDirection>('asc');

  readonly view = computed(() =>
    sortStudentRows(this.rows(), this.sortKey(), this.sortDir()).map((r) => {
      const tone = toneOf(r.completionPct);
      return {
        row: r,
        task: r.assigned ? `${r.submitted}/${r.assigned}` : '—',
        pct: percentText(r.completionPct),
        width: r.completionPct ?? 0,
        textClass: TONE_TEXT[tone],
        barClass: TONE_BAR[tone],
        score: scoreText(r.averageScore),
      };
    }),
  );

  sortBy(key: StudentSortKey): void {
    if (this.sortKey() === key) this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }

  /** Lớp tĩnh của mũi tên: cột đang sắp rõ nét (xoay khi giảm dần), cột khác mờ. */
  arrowClass(key: StudentSortKey): string {
    if (this.sortKey() !== key) return 'opacity-30';
    return this.sortDir() === 'asc' ? '' : 'rotate-180';
  }

  ariaSort(key: StudentSortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) return 'none';
    return this.sortDir() === 'asc' ? 'ascending' : 'descending';
  }
}
