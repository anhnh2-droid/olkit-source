import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge, type BadgeColor } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlInput } from '@edmicro/olkit/input';
import { OlPagination } from '@edmicro/olkit/pagination';
import type { SelectOption } from '@edmicro/olkit/select';
import { OlIcon } from '@edmicro/olkit-icons';
import {
  DETAIL_STATUS_LABELS,
  type AssignmentDetailRow,
  type DetailFilter,
  type DetailStatus,
} from '../../../../../shared/models/assignment-report.types';
import {
  detailCounts,
  filterDetailRows,
  sortDetailRowsByName,
} from '../../../../../shared/utils/assignment-report-stats';
import { scoreText } from '../../../../../shared/utils/assignment-report-format';

const PAGE_SIZE = 10;

/** Chữ viết tắt trên avatar — hai từ cuối của tên ("Mark Lee" → "ML", Figma `211:2751`). */
function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
}

/** Nhãn trạng thái: Chưa làm xám · Chờ chấm vàng · Đã làm xanh (Figma `211:2814` / `211:2820`). */
const STATUS_BADGE: Record<DetailStatus, BadgeColor> = {
  'not-submitted': 'gray',
  pending: 'warning',
  done: 'success',
};

/**
 * Bảng "Danh sách học sinh" của Chi tiết bài tập — Figma `211:2734`.
 *
 * Cột: Họ và tên (avatar + tài khoản) · Trạng thái · Số lần làm lại · Điểm số ·
 * Số câu đã làm · Tổng số câu · Tác vụ (Xem bài làm). Chưa nộp → "—" ở mọi cột số,
 * không ghi 0. Tìm theo tên / tài khoản, lọc trạng thái, 10 em mỗi trang.
 * Khối hẹp (< 900px) mỗi em một thẻ — không kéo ngang.
 */
@Component({
  selector: 'app-detail-student-table',
  standalone: true,
  imports: [OlAvatar, OlBadge, OlButton, OlDropdown, OlDropdownItem, OlInput, OlPagination, OlIcon],
  templateUrl: './detail-student-table.html',
  host: { class: '@container block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailStudentTable {
  readonly rows = input.required<AssignmentDetailRow[]>();
  /** Tổng số câu của đề; `null` = bài nộp tệp, không có dữ liệu câu. */
  readonly questionCount = input<number | null>(null);

  readonly filterChange = output<DetailFilter>();
  readonly extend = output<void>();
  readonly viewWork = output<AssignmentDetailRow>();
  readonly export = output<AssignmentDetailRow[]>();

  readonly pageSize = PAGE_SIZE;
  readonly query = signal('');
  readonly filter = signal<DetailFilter>('all');
  /** `true` = giữ thứ tự trong CSDL; mặc định xếp theo tên gọi (nút "Sắp xếp DS theo CSDL"). */
  readonly byDb = signal(false);
  /** Đổi lọc / tìm thì về trang 1. */
  readonly page = linkedSignal({
    source: () => [this.filter(), this.query(), this.byDb()] as const,
    computation: () => 1,
  });

  readonly counts = computed(() => detailCounts(this.rows()));
  readonly filterOptions = computed<SelectOption[]>(() => {
    const c = this.counts();
    const opts: SelectOption[] = [
      { label: `Xem tất cả (${c.all})`, value: 'all' },
      { label: `Đã làm (${c.done})`, value: 'done' },
    ];
    if (c.pending) opts.push({ label: `Chờ chấm (${c.pending})`, value: 'pending' });
    opts.push({ label: `Chưa làm (${c['not-submitted']})`, value: 'not-submitted' });
    return opts;
  });

  readonly filtered = computed(() => {
    const rows = filterDetailRows(this.rows(), this.filter(), this.query());
    return this.byDb() ? rows : sortDetailRowsByName(rows);
  });

  /** Nhãn nút lọc: "Xem tất cả" (Figma `257:2511`) hoặc trạng thái đang lọc kèm số em. */
  readonly filterLabel = computed(() =>
    this.filter() === 'all'
      ? 'Xem tất cả'
      : (this.filterOptions().find((o) => o.value === this.filter())?.label ?? 'Xem tất cả'),
  );
  readonly view = computed(() =>
    this.filtered()
      .slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE)
      .map((r) => ({
        row: r,
        initials: initialsOf(r.student.name),
        statusLabel: DETAIL_STATUS_LABELS[r.status],
        statusColor: STATUS_BADGE[r.status],
        retakes: r.retakes === null ? '—' : String(r.retakes),
        score: scoreText(r.score),
        answered: r.answered === null ? '—' : String(r.answered),
        total:
          r.status === 'not-submitted' || this.questionCount() === null
            ? '—'
            : String(this.questionCount()),
      })),
  );

  readonly info = computed(() => {
    const n = this.filtered().length;
    if (!n) return 'Không có học sinh';
    const from = (this.page() - 1) * PAGE_SIZE + 1;
    return `Hiển thị ${from}–${Math.min(n, this.page() * PAGE_SIZE)} trên ${n} học sinh`;
  });

  onFilter(value: unknown): void {
    if (typeof value !== 'string' || value === this.filter()) return;
    this.filter.set(value as DetailFilter);
    this.filterChange.emit(value as DetailFilter);
  }

  onQuery(value: unknown): void {
    this.query.set(typeof value === 'string' ? value : '');
  }
}
