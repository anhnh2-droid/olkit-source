import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ClassTaskReport, ReportThresholds } from '../../../common/models/report.types';
import {
  TONE_TEXT,
  completionTone,
  formatScore,
  scoreTone,
} from '../../../common/functions/report-format';
import { ScoreHistogramComponent } from '../score-histogram/score-histogram.component';

interface TaskRow {
  id: string;
  label: string;
  avg: string;
  avgClass: string;
  doers: string;
  doersClass: string;
  bins: ClassTaskReport['scoreBins'];
}

/** "Chi tiết nhiệm vụ · lớp X" — mỗi dòng một nhiệm vụ, kèm phổ điểm. */
@Component({
  selector: 'app-task-detail-table',
  standalone: true,
  imports: [ScoreHistogramComponent],
  templateUrl: './task-detail-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetailTableComponent {
  readonly tasks = input.required<ClassTaskReport[]>();
  readonly studentCount = input.required<number>();
  readonly thresholds = input.required<ReportThresholds>();
  readonly decimalSeparator = input<string>(',');

  protected readonly rows = computed<TaskRow[]>(() => {
    const t = this.thresholds();
    const sep = this.decimalSeparator();
    return this.tasks().map((task) => ({
      id: task.taskId,
      label: `${task.code} · ${task.title}`,
      avg: formatScore(task.avgScore, sep),
      avgClass: TONE_TEXT[scoreTone(task.avgScore, t)],
      doers: `${task.submissionCount}/${this.studentCount()}`,
      doersClass: TONE_TEXT[completionTone(task.completionPct, t)],
      bins: task.scoreBins,
    }));
  });
}
