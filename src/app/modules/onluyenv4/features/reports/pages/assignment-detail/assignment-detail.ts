import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlIcon } from '@edmicro/olkit-icons';
import { buildAssignmentReport } from '../../../../core/data/assignment-report-builder';
import { DeadlineExtensionStore } from '../../../../core/services/deadline-extension.store';
import { HeaderSlotStore } from '../../../../core/services/header-slot.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { PageState } from '../../../../shared/components/page-state/page-state';
import {
  DETAIL_STATUS_LABELS,
  STUDENT_TEST_URL,
  type ReminderNotice,
  SOURCE_ICONS,
  SOURCE_LABELS,
  type AssignmentDetailRow,
  type DetailFilter,
} from '../../../../shared/models/assignment-report.types';
import {
  averageCorrectPct,
  detailRows,
  percentFloor,
  questionStats,
} from '../../../../shared/utils/assignment-report-stats';
import { dateTimeComma, modeLabel } from '../../../../shared/utils/assignment-report-format';
import { detailSheet } from '../../../../shared/utils/assignment-report-export';
import { XLSX_MIME, buildXlsx } from '../../../../shared/utils/xlsx';
import { ExtendDeadlineModal } from '../../components/extend-deadline-modal/extend-deadline-modal';
import { DetailCharts } from './detail-charts/detail-charts';
import { ExtendStudentsModal } from './extend-students-modal/extend-students-modal';
import { RemindModal } from './remind-modal/remind-modal';
import { DetailStudentTable } from './detail-student-table/detail-student-table';

/**
 * Chi tiết bài tập — Figma `211:2670` ("báo cáo chi tiết"), mở từ menu ⋯ ›
 * "Chi tiết bài tập" của màn Báo cáo thống kê bài tập (người dùng 2026-11-11).
 *
 * Khác Figma có chủ ý (Phase 1 — bản bàn giao 10/11/2026):
 * - Bỏ nút "Trợ lý AI": AI không thuộc Phase 1.
 * - Đường "TB" ở biểu đồ tỉ lệ đúng tính trên các bài ĐÃ NỘP — Figma ghi 13 %
 *   (tính cả học sinh chưa làm là 0 %), trái luật "chưa nộp không phải 0".
 * - Thêm trạng thái "Chờ chấm" (bài chấm tay đã nộp, chưa chấm) cạnh Đã làm / Chưa làm.
 *
 * Nút quay lại giữ nguyên query của màn báo cáo (Môn, Lớp, Thời gian, tab).
 * Gia hạn toàn lớp mở popup Figma `160:5974` (dùng chung với màn báo cáo).
 * Gia hạn cho HS chưa làm mở popup Figma `181:2460`.
 * Nhắc HS chưa làm mở popup Figma `196:1819`.
 * Cập nhật điểm, Xem câu hỏi, Làm thử, Xoá: popup Figma
 * chưa dựng — chỉ báo "chưa có trong bản mẫu", KHÔNG báo đã làm.
 */
@Component({
  selector: 'app-assignment-detail',
  standalone: true,
  imports: [
    RouterLink,
    OlBadge,
    OlButton,
    OlDropdown,
    OlDropdownItem,
    OlIcon,
    PageState,
    DetailStudentTable,
    DetailCharts,
    ExtendDeadlineModal,
    ExtendStudentsModal,
    RemindModal,
  ],
  templateUrl: './assignment-detail.html',
  host: { class: '@container block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);
  private readonly extensions = inject(DeadlineExtensionStore);

  readonly today = new Date();
  private readonly data = buildAssignmentReport(this.today);

  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  readonly assignment = computed(
    () =>
      this.extensions
        .apply(this.data.assignments)
        .find((a) => a.id === this.params().get('assignmentId')) ?? null,
  );
  readonly className = computed(
    () => this.data.classes.find((c) => c.id === this.assignment()?.classId)?.name ?? '',
  );

  readonly subjectName = computed(
    () => this.data.subjects.find((s) => s.id === this.assignment()?.subjectId)?.name ?? '',
  );

  readonly rows = computed<AssignmentDetailRow[]>(() => {
    const a = this.assignment();
    return a ? detailRows(a, this.data.students, this.data.attempts) : [];
  });
  readonly questions = computed(() => {
    const a = this.assignment();
    return a ? questionStats(a, this.data.attempts) : [];
  });
  readonly submitted = computed(
    () => this.rows().filter((r) => r.status !== 'not-submitted').length,
  );
  readonly submitPct = computed(() => percentFloor(this.submitted(), this.rows().length));
  readonly avgCorrect = computed(() => averageCorrectPct(this.rows()));

  readonly sourceLabels = SOURCE_LABELS;
  readonly sourceIcons = SOURCE_ICONS;
  readonly mode = computed(() => {
    const a = this.assignment();
    return a ? modeLabel(a.mode) : '';
  });
  readonly assignedText = computed(() => {
    const a = this.assignment();
    return a ? dateTimeComma(a.assignedAt) : '';
  });
  readonly dueText = computed(() => {
    const a = this.assignment();
    return a ? dateTimeComma(a.dueAt) : '';
  });

  /** Lọc hiện tại của bảng — để file Excel ghi đúng phạm vi. */
  readonly filter = signal<DetailFilter>('all');
  readonly extendOpen = signal(false);
  /** Popup "Gia hạn cho học sinh quá hạn" — Figma `181:2460`. */
  readonly studentsExtendOpen = signal(false);
  /** Popup "Nhắc nhở làm bài" — Figma `196:1819`. */
  readonly remindOpen = signal(false);
  readonly reminder = computed<ReminderNotice | null>(() => {
    const a = this.assignment();
    if (!a) return null;
    return {
      className: this.className(),
      subjectName: this.subjectName(),
      title: a.title,
      assignedAt: a.assignedAt,
      dueAt: a.dueAt,
      duration: a.questionCount ? `${this.mode()} · ${a.questionCount} câu` : this.mode(),
      link: STUDENT_TEST_URL + a.id,
      students: this.notSubmittedRows().map((r) => r.student.name),
    };
  });

  openRemind(): void {
    if (!this.notSubmittedRows().length) {
      this.notify.info('Tất cả học sinh đã làm bài — không cần nhắc.');
      return;
    }
    this.remindOpen.set(true);
  }

  readonly notSubmittedRows = computed(() =>
    this.rows().filter((r) => r.status === 'not-submitted'),
  );

  constructor() {
    const header = inject(HeaderSlotStore);
    const destroyRef = inject(DestroyRef);
    header.setBack({ label: 'Báo cáo bài tập', onBack: () => this.goBack() }, destroyRef);
    header.setCrumb(() => 'Chi tiết bài tập', destroyRef);
  }

  goBack(): void {
    void this.router.navigate(['/onluyenv4/reports/assignments'], {
      queryParams: this.route.snapshot.queryParams,
    });
  }

  openGrading(): void {
    void this.router.navigate(['grading'], {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
    });
  }

  notBuilt(action: string): void {
    this.notify.info(`${action}: chưa có trong bản mẫu.`);
  }

  exportExcel(rows: AssignmentDetailRow[]): void {
    const a = this.assignment();
    if (!a || !rows.length) {
      this.notify.warning('Không có học sinh nào trong phạm vi đang lọc để xuất.');
      return;
    }
    const filterLabel =
      this.filter() === 'all' ? 'Tất cả' : DETAIL_STATUS_LABELS[this.filter() as 'done'];
    const sheet = detailSheet(a, rows, {
      className: this.className(),
      exportedAt: new Date(),
      filterLabel,
    });
    const url = URL.createObjectURL(new Blob([buildXlsx(sheet) as BlobPart], { type: XLSX_MIME }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `Chi_tiet_bai_tap_${a.id}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
