import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, Observable, catchError, combineLatest, filter, switchMap, tap } from 'rxjs';
import { OlButton, OlSelect, OlSkeleton, SelectOption } from '@edmicro/olkit';
import type {
  ClassStudentsReport,
  ClassTasksReport,
  StudentSort,
  TeacherReportClasses,
  TeacherReportContext,
} from '../../../../data/api.types';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import {
  PageState,
  PageStateComponent,
} from '../../../../shared/components/page-state/page-state.component';
import {
  GradeBar,
  GradeCompletionChartComponent,
} from '../../components/grade-completion-chart/grade-completion-chart.component';
import {
  KpiIconTone,
  KpiListItem,
  ReportKpiCardComponent,
} from '../../components/report-kpi-card/report-kpi-card.component';
import { StudentResultTableComponent } from '../../components/student-result-table/student-result-table.component';
import { TaskDetailTableComponent } from '../../components/task-detail-table/task-detail-table.component';
import {
  TaskPoint,
  TaskResultChartComponent,
} from '../../components/task-result-chart/task-result-chart.component';
import {
  ReportTone,
  completionTone,
  formatDayMonth,
  formatScore,
  scoreTone,
} from '../../models/report-format';
import { TeacherReportService } from '../../services/teacher-report.service';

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
 * Báo cáo giáo viên bộ môn — `/onluyenv4/bao-cao`.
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
 * ## Mỗi luồng dữ liệu một `switchMap`
 *
 * Giáo viên bấm 10A1 rồi 10A2 liền tay: không có `switchMap` thì phản hồi của
 * 10A1 về SAU có thể đè lên 10A2, màn hiện tiêu đề "lớp 10A2" với số của 10A1.
 * `switchMap` huỷ yêu cầu cũ khi có yêu cầu mới.
 */
@Component({
  selector: 'app-teacher-report',
  standalone: true,
  imports: [
    OlButton,
    OlSelect,
    OlSkeleton,
    PageHeaderComponent,
    PageStateComponent,
    ReportKpiCardComponent,
    GradeCompletionChartComponent,
    TaskResultChartComponent,
    TaskDetailTableComponent,
    StudentResultTableComponent,
  ],
  templateUrl: './teacher-report.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherReportComponent {
  private readonly api = inject(TeacherReportService);
  private readonly destroyRef = inject(DestroyRef);

  // ── Trạng thái người dùng chọn ────────────────────────────────────────
  readonly periodId = signal<string | null>(null);
  readonly selectedClassId = signal<string | null>(null);
  readonly sort = signal<StudentSort>('completion_asc');
  readonly weakOnly = signal<boolean>(false);

  // ── Dữ liệu từ API ────────────────────────────────────────────────────
  readonly context = signal<TeacherReportContext | null>(null);
  readonly contextState = signal<PageState>('loading');

  readonly classesReport = signal<TeacherReportClasses | null>(null);
  readonly classesState = signal<PageState>('loading');

  readonly tasksReport = signal<ClassTasksReport | null>(null);
  readonly studentsReport = signal<ClassStudentsReport | null>(null);
  readonly classDetailState = signal<PageState>('loading');

  /**
   * Danh sách học sinh KHÔNG lọc, chỉ để tính thẻ "Học sinh cần hỗ trợ".
   *
   * Không lấy từ `studentsReport`: bảng có thể đang lọc "chỉ HS cần chú ý",
   * và bộ lọc đó dựa trên tỉ lệ hoàn thành — một em điểm 5,2 nhưng làm đủ bài
   * bị lọc mất khỏi bảng mà vẫn có thể là một trong ba em điểm thấp nhất.
   * Xem `docs/api-contract.md` mục 6 — đề nghị backend trả sẵn danh sách này.
   */
  readonly allStudents = signal<ClassStudentsReport | null>(null);

  // ── Suy ra ────────────────────────────────────────────────────────────
  readonly separator = computed(() => this.context()?.subject.decimalSeparator ?? ',');
  readonly isAllClasses = computed(() => this.selectedClassId() == null);

  readonly selectedClass = computed(() =>
    this.context()?.classes.find((c) => c.id === this.selectedClassId()),
  );

  readonly periodOptions = computed<SelectOption[]>(
    () => this.context()?.periods.map((p) => ({ label: p.label, value: p.id })) ?? [],
  );

  readonly subtitle = computed(() => {
    const ctx = this.context();
    const totals = this.classesReport()?.totals;
    if (!ctx) return '';
    const students = totals?.studentCount ?? ctx.classes.reduce((a, c) => a + c.studentCount, 0);
    return `GV ${ctx.teacher.name} · ${ctx.classes.length} lớp · ${students} học sinh`;
  });

  readonly kpis = computed<KpiView[]>(() =>
    this.isAllClasses() ? this.allClassesKpis() : this.oneClassKpis(),
  );

  readonly gradeCharts = computed(() => {
    const report = this.classesReport();
    if (!report) return [];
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

  constructor() {
    this.loadContext();
    this.watchClasses();
    this.watchClassDetail();
    this.watchStudents();
  }

  // ── Thao tác ──────────────────────────────────────────────────────────

  selectPeriod(periodId: string | null): void {
    if (periodId) this.periodId.set(periodId);
  }

  selectClass(classId: string | null): void {
    this.selectedClassId.set(classId);
  }

  retryContext(): void {
    this.loadContext();
  }

  // ── Nạp dữ liệu ───────────────────────────────────────────────────────

  private loadContext(): void {
    this.contextState.set('loading');
    this.api
      .getContext()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (ctx) => {
          this.context.set(ctx);
          this.contextState.set('ready');
          const initial = ctx.periods.find((p) => p.default) ?? ctx.periods[0];
          this.periodId.set(initial?.id ?? null);
        },
        error: () => this.contextState.set('error'),
      });
  }

  private watchClasses(): void {
    toObservable(this.periodId)
      .pipe(
        filter((id): id is string => !!id),
        tap(() => this.classesState.set('loading')),
        switchMap((periodId) =>
          this.guard(this.api.getClasses(this.subjectId(), periodId), this.classesState),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((report) => {
        this.classesReport.set(report);
        this.classesState.set('ready');
      });
  }

  /** Nhiệm vụ + danh sách không lọc — cùng đổi theo (kỳ, lớp). */
  private watchClassDetail(): void {
    combineLatest([toObservable(this.periodId), toObservable(this.selectedClassId)])
      .pipe(
        filter((pair): pair is [string, string] => !!pair[0] && !!pair[1]),
        // Xoá số cũ NGAY: giữ lại thì 600ms chờ, màn hiện tiêu đề "lớp 10A2"
        // với học sinh của 10A1 — sai mà trông như đúng.
        tap(() => {
          this.classDetailState.set('loading');
          this.tasksReport.set(null);
          this.allStudents.set(null);
          this.studentsReport.set(null);
        }),
        switchMap(([periodId, classId]) =>
          this.guard(
            combineLatest([
              this.api.getClassTasks(classId, this.subjectId(), periodId),
              this.api.getClassStudents(classId, this.subjectId(), periodId, {
                sort: 'completion_asc',
                weakOnly: false,
              }),
            ]),
            this.classDetailState,
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(([tasks, students]) => {
        this.tasksReport.set(tasks);
        this.allStudents.set(students);
        this.classDetailState.set('ready');
      });
  }

  /** Bảng học sinh — đổi theo (kỳ, lớp, sắp xếp, lọc). */
  private watchStudents(): void {
    combineLatest([
      toObservable(this.periodId),
      toObservable(this.selectedClassId),
      toObservable(this.sort),
      toObservable(this.weakOnly),
    ])
      .pipe(
        filter((q): q is [string, string, StudentSort, boolean] => !!q[0] && !!q[1]),
        switchMap(([periodId, classId, sort, weakOnly]) =>
          this.guard(
            this.api.getClassStudents(classId, this.subjectId(), periodId, { sort, weakOnly }),
            this.classDetailState,
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((report) => this.studentsReport.set(report));
  }

  /** Lỗi thì đặt trạng thái `error` và nuốt luồng — không để một lỗi giết cả `switchMap`. */
  private guard<T>(source: Observable<T>, state: { set(v: PageState): void }): Observable<T> {
    return source.pipe(
      catchError(() => {
        state.set('error');
        return EMPTY;
      }),
    );
  }

  private subjectId(): string {
    return this.context()?.subject.id ?? '';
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
