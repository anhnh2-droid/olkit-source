import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_filter_bold_duotone,
  solar_sort_vertical_bold_duotone,
} from '@edmicro/olkit-icons/solar';
import type {
  ReportThresholds,
  StudentRating,
  StudentReportRow,
  StudentSort,
} from '../../../../../shared/models/report.types';
import {
  RATING_BADGE,
  TONE_PROGRESS,
  TONE_TEXT,
  completionTone,
  formatMinutes,
  formatScore,
  initialOf,
  scoreTone,
} from '../../../../../shared/utils/report-format';

interface StudentRow {
  id: string;
  name: string;
  initial: string;
  done: string;
  pct: number;
  pctClass: string;
  progressColor: (typeof TONE_PROGRESS)[keyof typeof TONE_PROGRESS];
  score: string;
  scoreClass: string;
  selfCount: string;
  selfTime: string;
  ratingLabel: string;
  ratingColor: (typeof RATING_BADGE)[StudentRating];
  link: string[];
}

/**
 * "Kết quả học tập học sinh · lớp X".
 *
 * Lọc và sắp là `model()`: bảng chỉ ĐỔI giá trị, trang cha thấy đổi thì gọi
 * lại API — backend làm việc lọc/sắp vì danh sách có phân trang
 * (xem `ClassStudentsReport`). Bảng không tự lọc `students()`.
 */
@Component({
  selector: 'app-student-result-table',
  standalone: true,
  imports: [RouterLink, OlAvatar, OlBadge, OlButton, OlIcon, OlProgress],
  templateUrl: './student-result-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_filter_bold_duotone, solar_sort_vertical_bold_duotone })],
})
export class StudentResultTable {
  readonly className = input.required<string>();
  readonly students = input.required<StudentReportRow[]>();
  readonly ratingLabels = input.required<Record<StudentRating, string>>();
  readonly thresholds = input.required<ReportThresholds>();
  readonly decimalSeparator = input<string>(',');

  readonly weakOnly = model<boolean>(false);
  readonly sort = model<StudentSort>('completion_asc');

  protected readonly rows = computed<StudentRow[]>(() => {
    const t = this.thresholds();
    const sep = this.decimalSeparator();
    const labels = this.ratingLabels();
    return this.students().map((s) => {
      const pTone = completionTone(s.completionPct, t);
      return {
        id: s.studentId,
        name: s.name,
        initial: initialOf(s.name),
        done: `${s.completedTaskCount}/${s.taskCount}`,
        pct: s.completionPct,
        pctClass: TONE_TEXT[pTone],
        progressColor: TONE_PROGRESS[pTone],
        score: formatScore(s.avgScore, sep),
        scoreClass: TONE_TEXT[scoreTone(s.avgScore, t)],
        selfCount: s.selfStudyTaskCount ? String(s.selfStudyTaskCount) : '—',
        selfTime: formatMinutes(s.selfStudyMinutes),
        ratingLabel: labels[s.rating],
        ratingColor: RATING_BADGE[s.rating],
        link: ['/onluyenv4', 'reports', 'students', s.studentId],
      };
    });
  });

  protected readonly weakLabel = computed(() =>
    this.weakOnly() ? 'Chỉ HS cần chú ý' : 'Tất cả học sinh',
  );

  protected readonly sortLabel = computed(() =>
    this.sort() === 'completion_asc' ? 'Yếu lên đầu' : 'Theo tên',
  );

  protected toggleWeakOnly(): void {
    this.weakOnly.update((v) => !v);
  }

  protected toggleSort(): void {
    this.sort.update((v) => (v === 'completion_asc' ? 'name_asc' : 'completion_asc'));
  }
}
