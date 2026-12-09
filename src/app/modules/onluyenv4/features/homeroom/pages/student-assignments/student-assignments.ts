import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge, type BadgeColor } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlCard } from '@edmicro/olkit/card';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlPagination } from '@edmicro/olkit/pagination';
import { HeaderSlotStore } from '../../../../core/services/header-slot.store';
import { PageState } from '../../../../shared/components/page-state/page-state';
import {
  HOMEROOM_SUBJECTS,
  findHomeroomStudent,
  homeroomAssignments,
  homeroomSubmissions,
} from '../../../../core/data/homeroom-builder';
import { formatDayMonthKey, formatHomeroomScore } from '../../../../shared/utils/homeroom-format';
import {
  readRange,
  thisMonth,
  writeClassId,
  writeRange,
} from '../../../../shared/utils/homeroom-query';
import {
  assignmentsInRange,
  filterBySubmission,
  pageInfo,
  pageOf,
  studentAssignmentRows,
  submissionCounts,
} from '../../../../shared/utils/homeroom-stats';
import type {
  DateRangeKeys,
  SubmissionFilter,
  SubmissionStatus,
} from '../../../../shared/models/homeroom.types';
import { DateRangeFilter } from '../../components/date-range-filter/date-range-filter';

const PAGE_SIZE = 10;

/** Nhãn + màu `ol-badge` của từng trạng thái bài nộp. */
const STATUS_BADGE: Record<SubmissionStatus, { label: string; color: BadgeColor }> = {
  submitted: { label: 'Đã nộp', color: 'success' },
  late: { label: 'Nộp muộn', color: 'warning' },
  pending: { label: 'Chưa nộp', color: 'white' },
  overdue: { label: 'Quá hạn', color: 'danger' },
};

/**
 * Bài tập của một học sinh — Figma `12:1053` ("05 · Bài tập của học sinh").
 *
 * Mở từ bảng Báo cáo bài tập (tên hoặc mũi tên). Giữ lớp + khoảng ngày trên
 * URL nên quay lại bảng vẫn đúng chỗ.
 *
 * - Dãy môn: chọn MỘT môn (mặc định môn đầu, như thiết kế "Toán" đang chọn).
 * - Ba nút lọc Tất cả · Chưa nộp · Đã nộp đếm theo môn đang chọn.
 * - Hạn nộp chữ đỏ khi bài quá hạn.
 *
 * Bỏ thanh trên riêng của khung 05 (khung app đã có thanh trên), giữ nút
 * "← Danh sách học sinh" để quay lại. Không có đường dẫn (breadcrumb) —
 * người dùng bỏ 2026-10-02.
 */
@Component({
  selector: 'app-student-assignments',
  standalone: true,
  imports: [
    RouterLink,
    OlAvatar,
    OlBadge,
    OlButton,
    OlButtonGroup,
    OlCard,
    OlPagination,
    OlSegmented,
    OlSelect,
    PageState,
    DateRangeFilter,
  ],
  templateUrl: './student-assignments.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentAssignments {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  constructor() {
    // Nút ← trên HEADER (2026-10-07; trước nằm trong thân trang). Khai lúc
    // chạy vì đích phụ thuộc trạng thái: về bảng Báo cáo bài tập GIỮ lớp +
    // khoảng ngày (`backQuery`). Tự gỡ khi rời màn.
    const header = inject(HeaderSlotStore);
    const destroyRef = inject(DestroyRef);
    header.setBack({ label: 'Danh sách học sinh', onBack: () => this.goBack() }, destroyRef);
    // Mục cuối đường dẫn trên header: tên học sinh (đọc signal — đổi theo dữ liệu)
    header.setCrumb(() => this.student()?.name ?? '', destroyRef);
  }

  readonly today = new Date();
  readonly pageSize = PAGE_SIZE;
  readonly subjects = HOMEROOM_SUBJECTS;
  readonly subjectOptions: SelectOption[] = HOMEROOM_SUBJECTS.map((s) => ({
    label: s.name,
    value: s.id,
  }));
  readonly statusBadge = STATUS_BADGE;
  readonly dayMonth = formatDayMonthKey;
  readonly score = formatHomeroomScore;

  private readonly paramMap = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  private readonly queryMap = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly student = computed(() => findHomeroomStudent(this.paramMap().get('studentId') ?? ''));
  readonly range = computed(() => readRange(this.queryMap(), thisMonth(this.today)));

  readonly subjectId = signal(HOMEROOM_SUBJECTS[0].id);
  readonly filter = signal<SubmissionFilter>('all');

  private readonly allRows = computed(() => {
    const student = this.student();
    if (!student) return [];
    return studentAssignmentRows(
      student.id,
      HOMEROOM_SUBJECTS,
      assignmentsInRange(homeroomAssignments(this.today), this.range()),
      homeroomSubmissions(student.classId, this.today),
    );
  });

  private readonly subjectRows = computed(() =>
    this.allRows().filter((r) => r.subject.id === this.subjectId()),
  );

  readonly counts = computed(() => submissionCounts(this.subjectRows()));

  readonly filterOptions = computed<SegmentedOption[]>(() => {
    const c = this.counts();
    return [
      { value: 'all', label: `Tất cả (${c.all})` },
      { value: 'pending', label: `Chưa nộp (${c.pending})` },
      { value: 'submitted', label: `Đã nộp (${c.submitted})` },
    ];
  });

  readonly filtered = computed(() => filterBySubmission(this.subjectRows(), this.filter()));

  readonly page = linkedSignal({
    source: () => [this.student(), this.range(), this.subjectId(), this.filter()] as const,
    computation: () => 1,
  });

  readonly rows = computed(() => pageOf(this.filtered(), this.page(), PAGE_SIZE));
  readonly info = computed(() => pageInfo(this.page(), PAGE_SIZE, this.filtered().length, 'bài'));

  /** Quay lại bảng Báo cáo bài tập, giữ lớp + khoảng ngày. */
  readonly backQuery = computed(() => {
    const student = this.student();
    return {
      ...(student ? writeClassId(student.classId) : {}),
      ...writeRange(this.range()),
    };
  });

  /** Hạn nộp chữ đỏ: quá hạn chưa nộp, hoặc đã nộp nhưng muộn. */
  missedDue(status: SubmissionStatus): boolean {
    return status === 'overdue' || status === 'late';
  }

  goBack(): void {
    void this.router.navigate(['/onluyenv4/homeroom/assignments'], {
      queryParams: this.backQuery(),
    });
  }

  selectSubject(subjectId: string): void {
    this.subjectId.set(subjectId);
  }

  /** Ô chọn môn ở khối hẹp. */
  onSubjectSelect(value: string | number | null): void {
    if (typeof value === 'string') this.selectSubject(value);
  }

  setFilter(value: string | number | null): void {
    if (value === 'all' || value === 'pending' || value === 'submitted') this.filter.set(value);
  }

  setRange(range: DateRangeKeys): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: writeRange(range),
      queryParamsHandling: 'merge',
    });
  }
}
