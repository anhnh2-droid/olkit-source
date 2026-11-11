import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import {
  OlAvatar,
  OlBadge,
  OlButton,
  OlDropdown,
  OlDropdownItem,
  OlInput,
  OlPagination,
  OlTable,
} from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import { NotifyService } from '../../../../../core/services/notify.service';
import {
  STUDENT_RESULT_FILTER_OPTIONS,
  type AssessmentStudentResult,
  type StudentResultFilter,
} from '../../../../../shared/models/assessment.types';
import { formatScore } from '../../../../../shared/utils/assessment-format';
import { filterStudentResults } from '../../../../../shared/utils/assessment-students';

const PAGE_SIZE = 10;

/**
 * Bảng "Danh sách học sinh" của màn Quản lý bài — Figma `359:6640`.
 *
 * Đầu bảng: tiêu đề · tìm học sinh · lọc (Xem tất cả / Đã nộp / Chưa làm) ·
 * Xuất Excel. Cột số của học sinh chưa nộp hiện "—". "Xem bài →" chỉ có ở
 * học sinh đã nộp. Xuất Excel, Xem bài chưa nối → báo "đang xây dựng".
 */
@Component({
  selector: 'app-student-results',
  standalone: true,
  imports: [
    OlAvatar,
    OlBadge,
    OlButton,
    OlDropdown,
    OlDropdownItem,
    OlIcon,
    OlInput,
    OlPagination,
    OlTable,
  ],
  templateUrl: './student-results.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentResults {
  private readonly notify = inject(NotifyService);

  readonly students = input.required<AssessmentStudentResult[]>();

  readonly pageSize = PAGE_SIZE;
  readonly filterOptions = STUDENT_RESULT_FILTER_OPTIONS;

  readonly query = signal('');
  readonly filter = signal<StudentResultFilter>('all');
  readonly filterLabel = computed(
    () => this.filterOptions.find((o) => o.value === this.filter())?.label ?? 'Xem tất cả',
  );

  readonly filtered = computed(() =>
    filterStudentResults(this.students(), this.query(), this.filter()),
  );
  readonly page = linkedSignal({ source: this.filtered, computation: () => 1 });
  readonly rows = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });
  readonly summary = computed(() => {
    const total = this.filtered().length;
    if (!total) return 'Không có học sinh khớp';
    const start = (this.page() - 1) * PAGE_SIZE + 1;
    return `Hiển thị ${start}–${start + this.rows().length - 1} trên ${total} học sinh`;
  });

  readonly chipClass =
    'h-9 gap-1.5 rounded-md border border-default bg-neutral-primary px-3 text-sm text-body shadow-xs hover:bg-neutral-secondary focus:outline-hidden focus:ring-2 focus:ring-brand-subtle';

  num(value: number | null): string {
    return value === null ? '—' : String(value);
  }
  score(value: number | null): string {
    return value === null ? '—' : formatScore(value);
  }

  exportExcel(): void {
    this.notify.info('Xuất Excel danh sách học sinh đang xây dựng.');
  }

  viewWork(student: AssessmentStudentResult): void {
    this.notify.info(`Xem bài của ${student.name} đang xây dựng.`);
  }
}
