import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlButton } from '@edmicro/olkit/button';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlIcon } from '@edmicro/olkit-icons';
import { RouterLink } from '@angular/router';
import type { SortDirection } from '../../../../../shared/models/assignment-report.types';
import type { LmsReportRow, LmsReportSortKey } from '../../../../../shared/models/lms-report.types';
import { sortReportRows, sumRows } from '../../../../../shared/utils/lms-report-query';

/** Ba cột số — nhãn, icon và mô tả dùng chung cho đầu cột rộng lẫn thẻ hẹp. */
export const METRIC_COLUMNS: readonly {
  readonly key: LmsReportSortKey;
  readonly label: string;
  readonly icon: string;
}[] = [
  { key: 'created', label: 'Học liệu đã tạo', icon: 'solar:document-add-linear' },
  { key: 'school', label: 'Học liệu cấp trường', icon: 'solar:verified-check-linear' },
  { key: 'department', label: 'Học liệu cấp sở', icon: 'solar:diploma-linear' },
];

/** Số dòng mỗi trang — 10 như các bảng khác của khu. */
const PAGE_SIZE = 10;

/**
 * Bảng "Danh sách giáo viên" của màn Báo cáo học liệu số.
 *
 * Sáu cột: **STT · Danh sách giáo viên · Học liệu đã tạo · Học liệu cấp
 * trường · Học liệu cấp sở · Tác vụ**. Ba cột số sắp xếp được; mặc định
 * **Học liệu đã tạo giảm dần** — người xem mở báo cáo này để biết ai soạn
 * nhiều nhất, xếp A→Z thì phải lật trang mới thấy.
 *
 * ## Sắp xếp và chia trang nằm ở ĐÂY, lọc nằm ở trang cha
 *
 * Cha giữ bộ lọc vì bộ lọc còn chi phối nút "Xuất excel" và dải tóm tắt. Thứ
 * tự cột và trang thì chỉ bảng dùng, đẩy lên cha là cha phải biết tên cột.
 *
 * ## STT đánh theo trang đang xem
 *
 * Dòng đầu trang 2 là số 11, không phải số 1 — cùng cách mọi bảng có phân
 * trang trong khu đánh số, để đọc cùng người khác qua màn hình còn chỉ đúng dòng.
 */
@Component({
  selector: 'app-teacher-table',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    OlAvatar,
    OlButton,
    OlDropdown,
    OlDropdownItem,
    OlIcon,
    OlPagination,
    RouterLink,
  ],
  templateUrl: './teacher-table.html',
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherTable {
  readonly rows = input.required<LmsReportRow[]>();

  /** Phát khi bấm ⋯ › "Xuất báo cáo giáo viên" — cha lo dựng file. */
  readonly exportTeacher = output<LmsReportRow>();

  protected readonly columns = METRIC_COLUMNS;
  protected readonly pageSize = PAGE_SIZE;

  protected readonly sortKey = signal<LmsReportSortKey>('created');
  protected readonly sortDir = signal<SortDirection>('desc');
  /**
   * Trang đang xem — về 1 mỗi khi danh sách dòng đổi.
   *
   * Bấm "Tìm kiếm" khi đang ở trang 3 mà bộ lọc mới chỉ còn 8 giáo viên thì
   * trang 3 rỗng, và bảng trông như hỏng. `linkedSignal` đặt lại theo nguồn.
   */
  protected readonly page = linkedSignal({ source: this.rows, computation: () => 1 });

  protected readonly sorted = computed(() =>
    sortReportRows(this.rows(), this.sortKey(), this.sortDir()),
  );

  /** Dòng của trang đang xem, kèm STT tính theo vị trí trong CẢ danh sách. */
  protected readonly view = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.sorted()
      .slice(start, start + PAGE_SIZE)
      .map((row, i) => ({ row, index: start + i + 1 }));
  });

  /** Tổng ba cột của mọi dòng đang lọc — chân bảng, không chỉ trang hiện tại. */
  protected readonly total = computed(() => sumRows(this.rows()));

  protected readonly info = computed(() => {
    const n = this.rows().length;
    if (!n) return 'Không có giáo viên nào';
    const from = (this.page() - 1) * PAGE_SIZE + 1;
    return `Hiện ${from}–${Math.min(from + PAGE_SIZE - 1, n)} trên ${n} giáo viên`;
  });

  /**
   * Đổi cột sắp xếp. Cột số mới chọn bắt đầu bằng GIẢM DẦN: bấm vào "Học liệu
   * cấp sở" là muốn xem ai nhiều nhất, không phải xem 12 dòng 0 đầu bảng.
   */
  protected sortBy(key: LmsReportSortKey): void {
    if (this.sortKey() === key) this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      this.sortKey.set(key);
      this.sortDir.set('desc');
    }
    this.page.set(1);
  }

  /** Mũi tên: cột đang sắp rõ nét (xoay khi giảm dần), cột khác mờ. */
  protected arrowClass(key: LmsReportSortKey): string {
    if (this.sortKey() !== key) return 'opacity-30';
    return this.sortDir() === 'asc' ? '' : 'rotate-180';
  }

  protected ariaSort(key: LmsReportSortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) return 'none';
    return this.sortDir() === 'asc' ? 'ascending' : 'descending';
  }
}
