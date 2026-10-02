import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  OlButton,
  OlCard,
  OlIcon,
  OlInput,
  OlPagination,
  type IconShapeColor,
} from '@edmicro/olkit';
import { PageStateComponent } from '../../../components/page-state/page-state.component';
import {
  HOMEROOM_CLASSES,
  HOMEROOM_SUBJECTS,
  homeroomAssignments,
  homeroomStudents,
  homeroomSubmissions,
} from '../../../common/data/homeroom-builder';
import { accountSlug } from '../../../common/functions/homeroom-format';
import {
  rangeLabel,
  readClassId,
  readRange,
  thisMonth,
  writeClassId,
  writeRange,
} from '../../../common/functions/homeroom-query';
import {
  assignmentsInRange,
  computeKpis,
  pageInfo,
  pageOf,
  studentProgressRows,
} from '../../../common/functions/homeroom-stats';
import type { DateRangeKeys, SubjectColumn } from '../../../common/models/homeroom.types';
import { DateRangeFilterComponent } from '../date-range-filter/date-range-filter.component';
import { AssignmentMatrixComponent } from './assignment-matrix/assignment-matrix.component';
import { HomeroomKpiCardComponent } from './homeroom-kpi-card/homeroom-kpi-card.component';
import { WeeklySummaryModalComponent } from './weekly-summary-modal/weekly-summary-modal.component';

const PAGE_SIZE = 10;

interface KpiView {
  icon: string;
  iconColor: IconShapeColor;
  label: string;
  value: string;
  unit: string;
  note: string;
  valueClass: string;
}

/**
 * Tab Báo cáo bài tập — Figma `4:2650` ("01 · Danh sách học sinh").
 *
 * Ghi chú của thiết kế: "Màn vào. Lớp 6A1, tất cả môn, tháng này. Học sinh xếp
 * theo số bài quá hạn." → khoảng ngày mặc định là THÁNG NÀY, bảng xếp theo
 * `studentProgressRows` (quá hạn giảm dần).
 *
 * Lớp và khoảng ngày đọc từ URL; đổi khoảng ngày là ghi lại URL. Mọi số liệu là
 * `computed()` từ (lớp, khoảng ngày, ô tìm) qua hàm thuần ở
 * `common/functions/homeroom-stats.ts` — bốn thẻ KPI và bảng luôn khớp nhau.
 */
@Component({
  selector: 'app-assignments',
  standalone: true,
  imports: [
    OlButton,
    OlCard,
    OlIcon,
    OlInput,
    OlPagination,
    PageStateComponent,
    DateRangeFilterComponent,
    HomeroomKpiCardComponent,
    AssignmentMatrixComponent,
    WeeklySummaryModalComponent,
  ],
  templateUrl: './assignments.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly today = new Date();
  readonly pageSize = PAGE_SIZE;

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly classId = computed(() =>
    readClassId(
      this.params(),
      HOMEROOM_CLASSES.map((c) => c.id),
    ),
  );
  readonly className = computed(
    () => HOMEROOM_CLASSES.find((c) => c.id === this.classId())?.name ?? '',
  );
  readonly range = computed(() => readRange(this.params(), thisMonth(this.today)));

  private readonly students = computed(() => homeroomStudents(this.classId()));
  private readonly assignments = computed(() =>
    assignmentsInRange(homeroomAssignments(this.today), this.range()),
  );
  private readonly submissions = computed(() => homeroomSubmissions(this.classId(), this.today));

  readonly kpis = computed(() =>
    computeKpis(this.students(), this.assignments(), this.submissions()),
  );

  readonly kpiCards = computed<KpiView[]>(() => {
    const k = this.kpis();
    return [
      {
        icon: 'solar:clipboard-list-bold-duotone',
        iconColor: 'brand',
        label: 'Bài đã giao',
        value: String(k.assignmentCount),
        unit: 'bài',
        note: `${k.subjectCount} môn · ${rangeLabel(this.range())}`,
        valueClass: 'text-fg-brand',
      },
      {
        icon: 'solar:chart-square-bold-duotone',
        iconColor: 'green',
        label: 'Tỉ lệ nộp',
        value: `${k.submitRatePct}%`,
        unit: '',
        note: `Toàn lớp · ${k.studentCount} học sinh`,
        valueClass: 'text-fg-success',
      },
      {
        icon: 'solar:document-text-bold-duotone',
        iconColor: 'yellow',
        label: 'Bài chưa nộp',
        value: String(k.pendingCount),
        unit: 'lượt',
        note: 'Gồm cả lượt đã quá hạn',
        valueClass: 'text-fg-warning',
      },
      {
        icon: 'solar:danger-triangle-bold-duotone',
        iconColor: 'red',
        label: 'Lượt quá hạn',
        value: String(k.overdueCount),
        unit: 'lượt',
        note: 'Đã qua hạn nộp, chưa nộp bài',
        valueClass: 'text-fg-danger',
      },
    ];
  });

  readonly subjectColumns = computed<SubjectColumn[]>(() =>
    HOMEROOM_SUBJECTS.map((s) => ({
      id: s.id,
      label: s.shortName,
      assigned: this.assignments().filter((a) => a.subjectId === s.id).length,
    })),
  );

  /** Ô tìm theo tên học sinh, không phân biệt dấu. */
  readonly query = signal('');

  private readonly allRows = computed(() =>
    studentProgressRows(this.students(), HOMEROOM_SUBJECTS, this.assignments(), this.submissions()),
  );

  readonly filteredRows = computed(() => {
    const q = accountSlug(this.query());
    return q
      ? this.allRows().filter((r) => accountSlug(r.student.name).includes(q))
      : this.allRows();
  });

  readonly page = linkedSignal({
    source: () => [this.classId(), this.range(), this.query()] as const,
    computation: () => 1,
  });

  readonly rows = computed(() => pageOf(this.filteredRows(), this.page(), PAGE_SIZE));
  readonly offset = computed(() => (this.page() - 1) * PAGE_SIZE);
  readonly info = computed(() =>
    pageInfo(this.page(), PAGE_SIZE, this.filteredRows().length, 'học sinh'),
  );

  /** Giữ lớp + khoảng ngày khi mở trang một học sinh. */
  readonly linkQuery = computed(() => ({
    ...writeClassId(this.classId()),
    ...writeRange(this.range()),
  }));

  readonly summaryOpen = signal(false);

  setRange(range: DateRangeKeys): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: writeRange(range),
      queryParamsHandling: 'merge',
    });
  }
}
