import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlSelect } from '@edmicro/olkit/select';
import { OlIcon } from '@edmicro/olkit-icons';
import {
  SOURCE_ICONS,
  SOURCE_LABELS,
  type AssignmentReportRow,
  type AssignmentTab,
} from '../../../../../shared/models/assignment-report.types';
import { remainingLabel } from '../../../../../shared/utils/assignment-report-stats';
import {
  dayMonthTime,
  modeLabel,
  scoreText,
} from '../../../../../shared/utils/assignment-report-format';

const PAGE_SIZE = 8;

/**
 * "Danh sách bài tập lớp …" — Figma `552:5238`.
 *
 * Cột: Tên bài (nguồn + hình thức) · Ngày giao · Hạn nộp · Đã nộp · Đã chấm ·
 * Điểm TB · Tác vụ (⋯: Chi tiết bài tập · Phổ điểm · Chấm bài · Gia hạn toàn
 * lớp, Figma `552:5181` menu mở).
 *
 * Bài hệ thống chấm tự động thì dòng 2 cột nộp là "Hệ thống chấm tự động" —
 * không hiện "Đã chấm x/y". Bài chấm tay mới có mục "Chấm bài".
 * Khối hẹp (< 900px) chuyển mỗi bài thành một thẻ — không kéo ngang.
 *
 * 8 bài mỗi trang, chân bảng "Hiển thị a–b trên n bài tập" + phân trang — Figma
 * `552:5548` (người dùng 2026-11-11: "rút gọn chỉ hiển thị 8 bài").
 */
@Component({
  selector: 'app-assignment-list',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    OlBadge,
    OlButton,
    OlDropdown,
    OlDropdownItem,
    OlPagination,
    OlSegmented,
    OlSelect,
    OlIcon,
  ],
  templateUrl: './assignment-list.html',
  host: { class: '@container block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentList {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly rows = input.required<AssignmentReportRow[]>();
  readonly className = input<string>('');
  readonly tabs = input.required<readonly { id: AssignmentTab; label: string }[]>();
  readonly tab = input.required<AssignmentTab>();
  readonly counts = input.required<Record<AssignmentTab, number>>();
  readonly now = input.required<Date>();

  readonly tabChange = output<AssignmentTab>();
  readonly distribution = output<AssignmentReportRow>();
  readonly extend = output<AssignmentReportRow>();

  readonly pageSize = PAGE_SIZE;
  /** Đổi tab / bộ lọc (danh sách mới) thì về trang 1. */
  readonly page = linkedSignal({ source: this.rows, computation: () => 1 });

  readonly tabOptions = computed<SegmentedOption<AssignmentTab>[]>(() =>
    this.tabs().map((t) => ({ value: t.id, label: `${t.label} (${this.counts()[t.id]})` })),
  );

  readonly view = computed(() =>
    this.rows()
      .slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE)
      .map((r) => ({
        row: r,
        sourceLabel: SOURCE_LABELS[r.assignment.source],
        sourceIcon: SOURCE_ICONS[r.assignment.source],
        mode: modeLabel(r.assignment.mode),
        isTest: r.assignment.mode.minutes !== null,
        assigned: dayMonthTime(r.assignment.assignedAt),
        due: dayMonthTime(r.assignment.dueAt),
        remaining: remainingLabel(r.remainingMs),
        manual: r.assignment.grading === 'manual',
        score: scoreText(r.averageScore),
      })),
  );

  readonly info = computed(() => {
    const n = this.rows().length;
    const from = (this.page() - 1) * PAGE_SIZE + 1;
    return `Hiển thị ${from}–${Math.min(n, this.page() * PAGE_SIZE)} trên ${n} bài tập`;
  });

  onTab(value: unknown): void {
    if (typeof value === 'string' && value !== this.tab())
      this.tabChange.emit(value as AssignmentTab);
  }

  /** Mở chi tiết, mang theo bộ lọc hiện tại để nút quay lại về đúng chỗ. */
  openDetail(row: AssignmentReportRow, sub?: 'grading'): void {
    void this.router.navigate(sub ? [row.assignment.id, sub] : [row.assignment.id], {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
    });
  }
}
