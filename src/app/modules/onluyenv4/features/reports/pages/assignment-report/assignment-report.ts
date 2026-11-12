import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlDateRangePicker, type DateRange } from '@edmicro/olkit/datepicker';
import { OlIcon } from '@edmicro/olkit-icons';
import { buildAssignmentReport } from '../../../../core/data/assignment-report-builder';
import { DeadlineExtensionStore } from '../../../../core/services/deadline-extension.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { PageState } from '../../../../shared/components/page-state/page-state';
import type {
  AssignmentReportRow,
  AssignmentTab,
  DateRangeFilterKeys,
} from '../../../../shared/models/assignment-report.types';
import {
  assignmentRows,
  assignmentsInScope,
  computeReportKpis,
  matchesTab,
  studentRows,
  tabCounts,
} from '../../../../shared/utils/assignment-report-stats';
import {
  assignmentReportSheet,
  exportFileName,
} from '../../../../shared/utils/assignment-report-export';
import {
  dateRangeOf,
  homeroomPresets,
  rangeKeysOf,
  toDateKey,
} from '../../../../shared/utils/homeroom-query';
import { XLSX_MIME, buildXlsx } from '../../../../shared/utils/xlsx';
import { dateKeyLabel } from '../../../../shared/utils/assignment-report-format';
import { AssignmentList } from './assignment-list/assignment-list';
import { ExtendDeadlineModal } from '../../components/extend-deadline-modal/extend-deadline-modal';
import { ScoreDistributionModal } from './score-distribution-modal/score-distribution-modal';
import { StudentProgress } from './student-progress/student-progress';

/** Chu vi tâm dải vòng Tỉ lệ nộp bài (r = 39,75) và thời gian chạy số %. */
const RING_LEN = 2 * Math.PI * 39.75;
const RING_MS = 1000;

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const TABS: readonly { id: AssignmentTab; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'open', label: 'Còn hạn' },
  { id: 'expired', label: 'Đã hết hạn' },
  { id: 'grading', label: 'Cần chấm' },
];

/** Mặc định: 30 ngày trước tới 14 ngày sau — đủ thấy bài đã hết hạn lẫn còn hạn. */
function defaultRange(today: Date): DateRangeFilterKeys {
  const from = new Date(today);
  from.setDate(from.getDate() - 30);
  const to = new Date(today);
  to.setDate(to.getDate() + 14);
  return { from: toDateKey(from), to: toDateKey(to) };
}

/**
 * Báo cáo thống kê bài tập (GVBM) — Figma `552:5181` "G01 · Báo cáo môn–lớp —
 * Bài tập đã giao".
 *
 * Bộ lọc Môn · Lớp · Thời gian và tab nằm trên URL
 * (`?subject=math&class=10A1&from=…&to=…&tab=all`) để quay lại từ chi tiết giữ
 * nguyên chỗ đang xem. Mọi khối (3 thẻ KPI, bảng học sinh, danh sách bài, file
 * Excel) là `computed()` từ CÙNG phạm vi qua `assignment-report-stats.ts`.
 *
 * Dữ liệu là MOCK (`assignment-report-builder.ts`) — chưa có API, chưa có phân
 * quyền thật; màn ghi rõ nhãn "Dữ liệu minh hoạ".
 */
@Component({
  selector: 'app-assignment-report',
  standalone: true,
  imports: [
    RouterLink,
    OlButton,
    OlDropdown,
    OlSelect,
    OlDateRangePicker,
    OlIcon,
    PageState,
    StudentProgress,
    AssignmentList,
    ScoreDistributionModal,
    ExtendDeadlineModal,
  ],
  templateUrl: './assignment-report.html',
  host: { class: '@container block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentReport {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);
  private readonly extensions = inject(DeadlineExtensionStore);

  readonly today = new Date();
  private readonly data = buildAssignmentReport(this.today);
  readonly tabs = TABS;
  readonly attempts = this.data.attempts;

  private readonly query = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly subjectOptions: SelectOption[] = this.data.subjects.map((s) => ({
    label: s.name,
    value: s.id,
  }));

  readonly subjectId = computed(() => {
    const v = this.query().get('subject');
    return this.data.subjects.some((s) => s.id === v) ? v! : this.data.subjects[0].id;
  });

  /** Chỉ các lớp được phân công dạy môn đang chọn. */
  readonly classes = computed(() =>
    this.data.classes.filter((c) => c.subjectIds.includes(this.subjectId())),
  );
  readonly classOptions = computed<SelectOption[]>(() =>
    this.classes().map((c) => ({ label: c.name, value: c.id })),
  );

  readonly classId = computed(() => {
    const v = this.query().get('class');
    const list = this.classes();
    return list.some((c) => c.id === v) ? v! : (list[0]?.id ?? '');
  });

  readonly range = computed<DateRangeFilterKeys>(() => {
    const from = this.query().get('from');
    const to = this.query().get('to');
    return from && to && DATE_KEY.test(from) && DATE_KEY.test(to) && from <= to
      ? { from, to }
      : defaultRange(this.today);
  });

  readonly tab = computed<AssignmentTab>(() => {
    const v = this.query().get('tab') as AssignmentTab | null;
    return TABS.some((t) => t.id === v) ? v! : 'all';
  });

  readonly subjectName = computed(
    () => this.data.subjects.find((s) => s.id === this.subjectId())?.name ?? '',
  );
  readonly className = computed(
    () => this.classes().find((c) => c.id === this.classId())?.name ?? '',
  );

  readonly dateValue = computed<DateRange>(() => dateRangeOf(this.range()));
  /** Chữ trong ô Thời gian: `01/11/2026 – 30/11/2026` (Figma `552:5198`). */
  readonly rangeText = computed(
    () => `${dateKeyLabel(this.range().from)} – ${dateKeyLabel(this.range().to)}`,
  );
  readonly dateOpen = signal(false);
  readonly presets = homeroomPresets(this.today);

  private readonly scoped = computed(() =>
    assignmentsInScope(
      this.extensions.apply(this.data.assignments),
      this.classId(),
      this.subjectId(),
      this.range(),
    ),
  );
  readonly rows = computed(() => assignmentRows(this.scoped(), this.data.attempts, this.today));
  readonly kpis = computed(() => computeReportKpis(this.rows()));
  readonly counts = computed(() => tabCounts(this.rows()));
  readonly visibleRows = computed(() => this.rows().filter((r) => matchesTab(r, this.tab())));

  readonly students = computed(() =>
    studentRows(
      this.data.students.filter((s) => s.classId === this.classId()),
      this.scoped(),
      this.data.attempts,
    ),
  );

  /** Khoảng thời gian dạng Figma `769:6556`: "01/05/2025-31/05/2025". */
  readonly rangeCompact = computed(
    () => `${dateKeyLabel(this.range().from)}-${dateKeyLabel(this.range().to)}`,
  );

  /**
   * Số % đang hiển thị trên vòng Tỉ lệ nộp bài — chạy từ giá trị cũ tới giá trị mới trong
   * `RING_MS`, chậm dần cuối (người dùng 2026-11-11: "làm motion chạy % trên thẻ 3"). Cung và số
   * cùng đọc tín hiệu này nên luôn khớp nhau. Máy bật "giảm chuyển động" thì nhảy thẳng tới đích.
   */
  readonly ringPct = signal(0);

  /** Cung đã tô của vòng (r = 39,75 — tâm dải 31,5–48 của Figma `769:6585`). */
  readonly ringDash = computed(() => `${(this.ringPct() / 100) * RING_LEN} ${RING_LEN}`);

  /** Chữ % trong vòng: số đang chạy, làm tròn xuống như công thức tỉ lệ. */
  readonly ringText = computed(() =>
    this.kpis().submitRatePct === null ? '—' : `${Math.floor(this.ringPct())}%`,
  );

  readonly submitRateText = computed(() => {
    const v = this.kpis().submitRatePct;
    return v === null ? '—' : String(v);
  });

  constructor() {
    let frame = 0;
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(frame));
    effect(() => {
      const target = this.kpis().submitRatePct ?? 0;
      untracked(() => {
        cancelAnimationFrame(frame);
        const from = this.ringPct();
        const reduce =
          typeof matchMedia === 'function' &&
          matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce || typeof requestAnimationFrame !== 'function' || from === target) {
          this.ringPct.set(target);
          return;
        }
        const t0 = performance.now();
        // Đọc `performance.now()` thay cho dấu thời gian của rAF: hai đồng hồ có thể lệch nhau
        // (đo trong test: tiến độ ra số âm, % thành -2650).
        const step = () => {
          const t = Math.min(1, Math.max(0, (performance.now() - t0) / RING_MS));
          const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
          this.ringPct.set(from + (target - from) * eased);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      });
    });
  }

  /** Bài đang mở popup Phổ điểm. */
  readonly distributionRow = signal<AssignmentReportRow | null>(null);
  readonly distributionOpen = signal(false);
  readonly extendRow = signal<AssignmentReportRow | null>(null);
  readonly extendOpen = signal(false);

  private navigate(params: Record<string, string | null>): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  selectSubject(value: unknown): void {
    if (typeof value !== 'string' || value === this.subjectId()) return;
    // Đổi môn thì lớp cũ có thể không dạy môn mới — bỏ `class` để về lớp đầu.
    this.navigate({ subject: value, class: null });
  }

  selectClass(value: unknown): void {
    if (typeof value === 'string' && value !== this.classId()) this.navigate({ class: value });
  }

  setRange(value: DateRange | null): void {
    const keys = rangeKeysOf(value);
    if (!keys) return;
    const cur = this.range();
    if (keys.from !== cur.from || keys.to !== cur.to)
      this.navigate({ from: keys.from, to: keys.to });
  }

  /** Chọn xong đủ hai đầu (hoặc một mốc nhanh) thì lọc và đóng lịch. */
  pickRange(value: DateRange | null): void {
    if (!rangeKeysOf(value)) return;
    this.setRange(value);
    this.dateOpen.set(false);
  }

  selectTab(id: AssignmentTab): void {
    this.navigate({ tab: id === 'all' ? null : id });
  }

  openDistribution(row: AssignmentReportRow): void {
    this.distributionRow.set(row);
    this.distributionOpen.set(true);
  }

  extendDeadline(row: AssignmentReportRow): void {
    this.extendRow.set(row);
    this.extendOpen.set(true);
  }

  /**
   * Xuất `.xlsx` mẫu v4: đúng các dòng đang hiện (cùng Môn, Lớp, Thời gian, tab)
   * — số trong file khớp số trên màn.
   */
  exportExcel(): void {
    const rows = this.visibleRows();
    if (!rows.length) {
      this.notify.warning('Không có bài nào trong phạm vi đang lọc để xuất.');
      return;
    }
    const sheet = assignmentReportSheet(rows, {
      subjectName: this.subjectName(),
      className: this.className(),
      range: this.range(),
      tabLabel: TABS.find((t) => t.id === this.tab())!.label,
      exportedAt: new Date(),
    });
    const bytes = buildXlsx(sheet);
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: XLSX_MIME }));
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName(this.subjectName(), this.className(), this.range());
    a.click();
    URL.revokeObjectURL(url);
  }
}
