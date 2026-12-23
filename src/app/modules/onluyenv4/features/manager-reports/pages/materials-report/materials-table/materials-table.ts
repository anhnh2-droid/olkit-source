import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlIcon } from '@edmicro/olkit-icons';
import type { SortDirection } from '../../../../../shared/models/assignment-report.types';
import {
  MATERIAL_METRIC_COLUMNS,
  type MaterialReportRow,
  type MaterialSortKey,
} from '../../../../../shared/models/manager-materials-report.types';
import { sortRows } from '../../../../../shared/utils/manager-materials-report-query';

/** Số dòng mỗi trang. */
const PAGE_SIZE = 20;

/**
 * Bảng số liệu của màn Báo cáo Học liệu số (Phòng / Sở GD).
 *
 * Tám cột: **STT · cột đầu (trường hoặc môn) · sáu cột số**. Cả bảy cột sau
 * STT đều sắp xếp được.
 *
 * ## Vì sao 20 dòng một trang, không phải 10
 *
 * Ở chế độ chi tiết bảng có 475 dòng. Mười dòng một trang là 48 trang, và
 * người dùng lật trang để tìm một trường thì chậm hơn mở thẳng file Excel —
 * tức là màn này thua chính thứ nó thay thế. Hai mươi dòng vẫn vừa một lần
 * cuộn trên màn 1440×900.
 *
 * ## Mặc định xếp theo TÊN, không theo một cột số
 *
 * Khác bảng giáo viên của `lms-report` (mặc định "đã tạo" giảm dần). Ở đây
 * sáu cột số không có cột nào là "cái chính": `pending` KHÔNG phải tổng của
 * năm cột kia (xem `manager-materials-report.types.ts`), nên chọn bất kỳ cột
 * nào làm mặc định cũng là ngầm bảo người xem rằng cột đó quan trọng hơn.
 * Xếp theo tên thì báo cáo mở ra giống một danh bạ — tra được ngay — và ai
 * muốn xếp theo số chỉ cần bấm một lần.
 *
 * ## Sắp xếp và chia trang nằm ở ĐÂY, lọc và gom nhóm nằm ở trang cha
 *
 * Cha giữ bộ lọc vì bộ lọc còn chi phối dải số liệu và nút "Xuất báo cáo".
 * Thứ tự cột và trang thì chỉ bảng dùng.
 *
 * Nên bấm tên trường KHÔNG tự lọc ở đây mà phát `selectSchool` lên cha — bảng
 * không được tự thu hẹp dữ liệu người khác truyền vào, nếu không dải số liệu
 * phía trên và file xuất ra sẽ nói một đằng, bảng một nẻo.
 */
@Component({
  selector: 'app-materials-table',
  standalone: true,
  imports: [OlIcon, OlPagination],
  templateUrl: './materials-table.html',
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaterialsTable {
  readonly rows = input.required<MaterialReportRow[]>();

  /** Đầu cột thứ hai — "Trường", "Môn học" hay "Trường / Môn học". */
  readonly labelHeader = input.required<string>();

  /** Đơn vị đếm trong dòng "Hiện 1–20 trên 139 …" — "trường", "dòng". */
  readonly unit = input.required<string>();

  /**
   * Bấm tên trường trên một dòng — phát `schoolId` để cha lọc theo trường đó.
   *
   * Mọi dòng đều có `schoolId`, kể cả chế độ "Chi tiết môn" (một dòng là
   * trường × môn): bấm vào đó lọc theo TRƯỜNG, không phải theo cặp — môn đã
   * không còn là tiêu chí lọc nữa kể từ 2026-12-23.
   */
  readonly selectSchool = output<string>();

  protected readonly columns = MATERIAL_METRIC_COLUMNS;
  protected readonly pageSize = PAGE_SIZE;

  protected readonly sortKey = signal<MaterialSortKey>('label');
  protected readonly sortDir = signal<SortDirection>('asc');

  /**
   * Trang đang xem — về 1 mỗi khi danh sách dòng đổi.
   *
   * Đổi bộ lọc hay đổi cách gom khi đang ở trang 20 thì trang đó rỗng, và
   * bảng trông như hỏng.
   */
  protected readonly page = linkedSignal({ source: this.rows, computation: () => 1 });

  protected readonly sorted = computed(() => sortRows(this.rows(), this.sortKey(), this.sortDir()));

  /** Dòng của trang đang xem, kèm STT tính theo vị trí trong CẢ danh sách. */
  protected readonly view = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.sorted()
      .slice(start, start + PAGE_SIZE)
      .map((row, i) => ({ row, index: start + i + 1 }));
  });

  protected readonly info = computed(() => {
    const n = this.rows().length;
    if (!n) return `Không có ${this.unit()} nào`;
    const from = (this.page() - 1) * PAGE_SIZE + 1;
    return `Hiện ${from}–${Math.min(from + PAGE_SIZE - 1, n)} trên ${n} ${this.unit()}`;
  });

  /**
   * Đổi cột sắp xếp.
   *
   * Cột SỐ mới chọn bắt đầu bằng giảm dần — bấm vào "Chờ duyệt" là muốn xem
   * nơi nào tồn nhiều nhất, không phải xem 200 dòng 0 đầu bảng. Cột TÊN thì
   * ngược lại, A → Z mới là thứ người ta chờ đợi.
   */
  protected sortBy(key: MaterialSortKey): void {
    if (this.sortKey() === key) this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      this.sortKey.set(key);
      this.sortDir.set(key === 'label' ? 'asc' : 'desc');
    }
    this.page.set(1);
  }

  /** Mũi tên: cột đang sắp rõ nét (xoay khi giảm dần), cột khác mờ. */
  protected arrowClass(key: MaterialSortKey): string {
    if (this.sortKey() !== key) return 'opacity-30';
    return this.sortDir() === 'asc' ? '' : 'rotate-180';
  }

  protected ariaSort(key: MaterialSortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) return 'none';
    return this.sortDir() === 'asc' ? 'ascending' : 'descending';
  }
}
