import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { OlButton, OlSelect, SelectOption } from '@edmicro/olkit';
import type {
  ClassStudentsReport,
  ClassTasksReport,
  StudentSort,
  TeacherReportClasses,
  TeacherReportContext,
} from '../../common/models/report.types';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import {
  GradeBar,
  GradeCompletionChartComponent,
} from './grade-completion-chart/grade-completion-chart.component';
import {
  KpiIconTone,
  KpiListItem,
  ReportKpiCardComponent,
} from './report-kpi-card/report-kpi-card.component';
import { StudentResultTableComponent } from './student-result-table/student-result-table.component';
import { TaskDetailTableComponent } from './task-detail-table/task-detail-table.component';
import {
  TaskPoint,
  TaskResultChartComponent,
} from './task-result-chart/task-result-chart.component';
import type { ReportTone } from '../../common/models/report.types';
import {
  completionTone,
  formatDayMonth,
  formatScore,
  scoreTone,
} from '../../common/functions/report-format';
import {
  TEACHER_REPORT_CONTEXT,
  buildClassStudents,
  buildClassTasks,
  buildClassesReport,
} from '../../common/data/report-builder';

/** Một thẻ KPI — hoặc giá trị, hoặc danh sách (`items` có phần tử). */
export interface KpiView {
  icon: string;
  iconTone: KpiIconTone;
  label: string;
  value?: string;
  unit?: string;
  valueTone?: ReportTone;
  note?: string;
  items?: KpiListItem[];
}

/**
 * Báo cáo giáo viên bộ môn — `/onluyenv4/reports`.
 *
 * Dựng theo thiết kế Claude Design "Báo cáo giáo viên bộ môn - standalone"
 * (dự án `49d38907…`, 2026-09-26) và hợp đồng API trong `api-samples/` của
 * chính dự án đó.
 *
 * ## Hai chế độ
 *
 * - **Tất cả lớp** (`selectedClassId = null`): 4 KPI tổng + biểu đồ theo khối
 * - **Một lớp**: 4 KPI của lớp + biểu đồ theo nhiệm vụ + bảng nhiệm vụ +
 *   bảng học sinh
 *
 * ## Dữ liệu
 *
 * Mọi số liệu là `computed()` từ (kỳ, lớp, sắp xếp, lọc) qua bộ sinh thuần
 * `common/models/report-builder.ts` ← `common/data/reports.json`. Đồng bộ nên không có
 * trạng thái đang tải, và không còn chuyện phản hồi lớp cũ đè lên lớp mới.
 */
@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    OlButton,
    OlSelect,
    PageHeaderComponent,
    ReportKpiCardComponent,
    GradeCompletionChartComponent,
    TaskResultChartComponent,
    TaskDetailTableComponent,
    StudentResultTableComponent,
  ],
  templateUrl: './reports.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
  // ── Dữ liệu mẫu cố định ───────────────────────────────────────────────
  readonly context = signal<TeacherReportContext>(TEACHER_REPORT_CONTEXT).asReadonly();

  // ── Trạng thái người dùng chọn ────────────────────────────────────────
  readonly periodId = signal<string>(
    (TEACHER_REPORT_CONTEXT.periods.find((p) => p.default) ?? TEACHER_REPORT_CONTEXT.periods[0]).id,
  );
  readonly selectedClassId = signal<string | null>(null);
  readonly sort = signal<StudentSort>('completion_asc');
  readonly weakOnly = signal<boolean>(false);

  // ── Dữ liệu suy từ lựa chọn — đồng bộ, không còn đua giữa các lượt gọi ──
  readonly classesReport = computed<TeacherReportClasses>(() =>
    buildClassesReport(this.periodId()),
  );

  readonly tasksReport = computed<ClassTasksReport | null>(() => {
    const classId = this.selectedClassId();
    return classId ? buildClassTasks(classId, this.periodId()) : null;
  });

  readonly studentsReport = computed<ClassStudentsReport | null>(() => {
    const classId = this.selectedClassId();
    return classId
      ? buildClassStudents(classId, this.periodId(), {
          sort: this.sort(),
          weakOnly: this.weakOnly(),
        })
      : null;
  });

  /**
   * Danh sách học sinh KHÔNG lọc, chỉ để tính thẻ "Học sinh cần hỗ trợ".
   *
   * Không lấy từ `studentsReport`: bảng có thể đang lọc "chỉ HS cần chú ý",
   * và bộ lọc đó dựa trên tỉ lệ hoàn thành — một em điểm 5,2 nhưng làm đủ bài
   * bị lọc mất khỏi bảng mà vẫn có thể là một trong ba em điểm thấp nhất.
   */
  readonly allStudents = computed<ClassStudentsReport | null>(() => {
    const classId = this.selectedClassId();
    return classId
      ? buildClassStudents(classId, this.periodId(), { sort: 'completion_asc', weakOnly: false })
      : null;
  });

  // ── Suy ra ────────────────────────────────────────────────────────────
  readonly separator = computed(() => this.context().subject.decimalSeparator ?? ',');
  readonly isAllClasses = computed(() => this.selectedClassId() == null);

  readonly selectedClass = computed(() =>
    this.context().classes.find((c) => c.id === this.selectedClassId()),
  );

  readonly periodOptions = computed<SelectOption[]>(() =>
    this.context().periods.map((p) => ({ label: p.label, value: p.id })),
  );

  readonly subtitle = computed(() => {
    const ctx = this.context();
    const students = this.classesReport().totals.studentCount;
    return `GV ${ctx.teacher.name} · ${ctx.classes.length} lớp · ${students} học sinh`;
  });

  readonly kpis = computed<KpiView[]>(() =>
    this.isAllClasses() ? this.allClassesKpis() : this.oneClassKpis(),
  );

  readonly gradeCharts = computed(() => {
    const report = this.classesReport();
    const selected = this.selectedClassId();
    return report.grades.map((g) => ({
      label: g.label,
      bars: report.classes
        .filter((c) => c.grade === g.grade)
        .map<GradeBar>((c) => ({
          id: c.classId,
          name: c.name,
          completionPct: c.completionPct,
          avgScore: c.avgScore,
          selected: c.classId === selected,
        })),
    }));
  });

  readonly taskPoints = computed<TaskPoint[]>(() => {
    const report = this.tasksReport();
    if (!report) return [];
    const sep = this.separator();
    return report.tasks.map((t) => {
      const due = formatDayMonth(t.dueAt);
      const avg = formatScore(t.avgScore, sep);
      return {
        code: t.code,
        dueLabel: due,
        completionPct: t.completionPct,
        avgScore: t.avgScore,
        avgLabel: avg,
        title:
          `${t.code} (${due}): ${t.submissionCount}/${report.meta.studentCount} ` +
          `học sinh làm · điểm TB ${avg}`,
      };
    });
  });

  // ── Thao tác ──────────────────────────────────────────────────────────

  selectPeriod(periodId: string | null): void {
    if (periodId) this.periodId.set(periodId);
  }

  selectClass(classId: string | null): void {
    this.selectedClassId.set(classId);
  }

  // ── KPI ───────────────────────────────────────────────────────────────

  private allClassesKpis(): KpiView[] {
    const report = this.classesReport();
    const t = this.context()?.thresholds;
    if (!report || !t) return [];
    const { totals } = report;
    const sep = this.separator();

    return [
      {
        icon: 'solar:clipboard-check-bold-duotone',
        iconTone: 'brand',
        label: 'Hoàn thành nhiệm vụ',
        value: String(totals.completionPct),
        unit: '%',
        valueTone: completionTone(totals.completionPct, t),
        note: `${totals.submissionCount}/${totals.expectedSubmissions} bài, ${totals.classCount} lớp`,
      },
      {
        icon: 'solar:medal-star-bold-duotone',
        iconTone: 'gold',
        label: 'Điểm trung bình',
        value: formatScore(totals.avgScore, sep),
        unit: '/10',
        valueTone: scoreTone(totals.avgScore, t),
        note: 'tính trên các bài đã chấm',
      },
      {
        icon: 'solar:user-cross-bold-duotone',
        iconTone: 'danger',
        label: 'Học sinh chưa làm bài',
        value: String(totals.idleStudentCount),
        unit: 'học sinh',
        valueTone: totals.idleStudentCount ? 'danger' : 'success',
        note: `trên tổng ${totals.studentCount} học sinh`,
      },
      {
        icon: 'solar:ranking-bold-duotone',
        iconTone: 'success',
        label: 'Lớp dẫn đầu',
        value: totals.bestClass.name,
        unit: `${totals.bestClass.completionPct}%`,
        valueTone: 'neutral',
        note: `thấp nhất: ${totals.worstClass.name} (${totals.worstClass.completionPct}%)`,
      },
    ];
  }

  private oneClassKpis(): KpiView[] {
    const tasks = this.tasksReport();
    const all = this.classesReport();
    const t = this.context()?.thresholds;
    if (!tasks || !t) return [];
    const sep = this.separator();
    const { summary } = tasks;

    const lowTasks = summary.lowestScoringTaskIds
      .map((id) => tasks.tasks.find((x) => x.taskId === id))
      .filter((x) => !!x)
      .map<KpiListItem>((x) => ({
        label: `${x.code} · ${x.title}`,
        value: formatScore(x.avgScore, sep),
        tone: scoreTone(x.avgScore, t),
      }));

    // Chưa có điểm (chưa làm bài) xếp lên ĐẦU — đó là em cần hỗ trợ nhất.
    const needSupport = [...(this.allStudents()?.students ?? [])]
      .sort((a, b) => (a.avgScore ?? -1) - (b.avgScore ?? -1))
      .slice(0, t.needSupportStudentCount)
      .map<KpiListItem>((s) => ({
        label: s.name,
        value: formatScore(s.avgScore, sep),
        tone: scoreTone(s.avgScore, t),
      }));

    return [
      {
        icon: 'solar:clipboard-check-bold-duotone',
        iconTone: 'brand',
        label: 'Hoàn thành nhiệm vụ',
        value: String(summary.completionPct),
        unit: '%',
        valueTone: completionTone(summary.completionPct, t),
        note: this.classNote(),
      },
      {
        icon: 'solar:medal-star-bold-duotone',
        iconTone: 'gold',
        label: 'Điểm trung bình lớp',
        value: formatScore(summary.avgScore, sep),
        unit: '/10',
        valueTone: scoreTone(summary.avgScore, t),
        note: `toàn bộ các lớp ${formatScore(all?.totals.avgScore ?? null, sep)}`,
      },
      {
        icon: 'solar:chart-square-bold-duotone',
        iconTone: 'danger',
        label: 'Bài có điểm TB thấp',
        items: lowTasks,
      },
      {
        icon: 'solar:user-hand-up-bold-duotone',
        iconTone: 'warning',
        label: 'Học sinh cần hỗ trợ',
        items: needSupport,
      },
    ];
  }

  private classNote(): string {
    const cls = this.classesReport()?.classes.find((c) => c.classId === this.selectedClassId());
    const tasks = this.tasksReport()?.summary.taskCount ?? 0;
    if (!cls) return `${tasks} nhiệm vụ`;
    return `${cls.submissionCount}/${cls.expectedSubmissions} bài · ${tasks} nhiệm vụ`;
  }
}
