import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlIcon } from '@edmicro/olkit-icons';
import {
  MANAGER_MATERIALS_LEVELS,
  MANAGER_MATERIALS_REPORT,
  MANAGER_MATERIALS_ROWS,
  MANAGER_MATERIALS_SCHOOLS,
  MANAGER_MATERIALS_SUBJECTS,
} from '../../../../core/data/manager-materials-report-builder';
import { NotifyService } from '../../../../core/services/notify.service';
import {
  MATERIAL_METRIC_COLUMNS,
  type ManagerMaterialsFilter,
  type MaterialGroupBy,
} from '../../../../shared/models/manager-materials-report.types';
import { dateKeyLabel } from '../../../../shared/utils/assignment-report-format';
import {
  buildRows,
  countScope,
  filterRows,
  schoolsOfLevel,
  sumMetrics,
} from '../../../../shared/utils/manager-materials-report-query';
import {
  exportFileName,
  materialsReportSheet,
  type MaterialExportContext,
} from '../../../../shared/utils/manager-materials-report-export';
import { XLSX_MIME, buildXlsx } from '../../../../shared/utils/xlsx';
import { MaterialsTable } from './materials-table/materials-table';

/** Nhãn khi một ô lọc để trống — dùng chung cho dải tóm tắt và tên file xuất. */
const ALL = 'Tất cả';

/** Icon của sáu thẻ số liệu, theo ĐÚNG thứ tự `MATERIAL_METRIC_COLUMNS`. */
const METRIC_ICONS: readonly string[] = [
  'solar:presentation-graph-bold-duotone',
  'solar:gallery-bold-duotone',
  'solar:cursor-bold-duotone',
  'solar:clipboard-check-bold-duotone',
  'solar:lightbulb-bold-duotone',
  'solar:clock-circle-bold-duotone',
];

/** Hai cách nhìn cùng một bảng số — xem `MaterialGroupBy`. */
const GROUP_OPTIONS: SegmentedOption[] = [
  { value: 'school', label: 'Theo trường' },
  { value: 'detail', label: 'Chi tiết môn' },
];

/** Đầu cột thứ hai và đơn vị đếm, theo cách gom đang chọn. */
const GROUP_META: Record<MaterialGroupBy, { header: string; unit: string }> = {
  school: { header: 'Trường', unit: 'trường' },
  detail: { header: 'Trường / Môn học', unit: 'dòng' },
};

/**
 * **Báo cáo Học liệu số** — `/onluyenv4/manager-reports/materials`, vai Phòng / Sở GD.
 *
 * Giao diện hoá đúng bảng Sở gửi (`documents/Bao_cao_HLS_HP.xlsx`): 475 dòng
 * trường × môn, sáu cột số. Nút "Xuất báo cáo" dựng lại chính file đó cho
 * phạm vi đang lọc.
 *
 * ## Vào từ mục lục, không phải từ menu
 *
 * Mục "Báo cáo, thống kê" của menu Phòng / Sở mở MỤC LỤC
 * (`/onluyenv4/manager-reports`, lớp `ManagerReports`); màn này là một thẻ
 * trên đó. Người dùng chốt 2026-12-22: giữ màn trung gian dù hôm nay mới có
 * một báo cáo, để chỗ cho những báo cáo sắp thêm và để khớp cách
 * `admin-reports` làm cho Ban giám hiệu.
 *
 * Hệ quả: `data.title` vẫn phải mang tên ĐỦ NGHĨA ("Báo cáo Học liệu số"),
 * không rút thành "Báo cáo" — nó nuôi mục cuối đường dẫn và tiêu đề tài
 * liệu, nơi không còn tiêu đề mục lục để dựa vào.
 *
 * Bản thân khối tiêu đề của thanh trên thì ẩn (`header.hideTitle`, người dùng
 * chốt 2026-12-23) và màn KHÔNG tự vẽ `h1` nào thay: trang mở thẳng bằng dải
 * nguồn số liệu rồi tới bộ lọc.
 *
 * ## Bộ lọc chỉ ăn khi bấm "Tìm kiếm" — trừ khi bấm thẳng vào tên trường
 *
 * Hai ô chọn ghi vào `draft…`, nút "Tìm kiếm" mới chép sang `filter` — cùng
 * cách `lms-report` làm. Lọc ngay lúc chọn thì đổi cả hai tiêu chí là bảng
 * tính lại hai lần và nhấp nháy giữa chừng. Đổi lại: `draft` khác `filter`
 * thì nút sáng lên, để không ai tưởng mình đã lọc rồi (xem `dirty`).
 *
 * Bấm TÊN TRƯỜNG trên bảng thì lọc NGAY (`selectSchool`), không qua nút: cú
 * bấm đó đã là một hành động dứt khoát rồi, bắt bấm thêm "Tìm kiếm" nữa là
 * hỏi lại một câu người dùng vừa trả lời. Chiều ngược lại cũng vậy: dấu × của
 * ô "Trường" gỡ lọc NGAY (`clearFilter`).
 *
 * Riêng ô **Trường** thu hẹp NGAY theo ô Cấp học, không chờ bấm: danh sách
 * 139 trường mà vẫn hiện đủ sau khi đã chọn "Tiểu học" thì chọn xong lại ra
 * bảng rỗng. Chọn cấp khác mà trường đang chọn không thuộc cấp đó thì ô
 * trường tự xoá.
 *
 * ## Hai cách gom, một nguồn
 *
 * "Theo trường" và "Chi tiết môn" đều gom từ cùng một mảng đã lọc nên hai chế
 * độ không thể lệch tổng nhau. Dải số liệu và nút xuất KHÔNG phụ thuộc cách gom
 * — gom lại là cách nhìn, không phải phạm vi.
 *
 * Người dùng chốt 2026-12-23 bỏ tab "Theo môn": gom theo môn thì cột "Trường"
 * mất nghĩa, mà Sở đọc báo cáo này theo trường chứ không theo môn.
 */
@Component({
  selector: 'app-materials-report',
  standalone: true,
  imports: [MaterialsTable, OlButton, OlIcon, OlSegmented, OlSelect],
  templateUrl: './materials-report.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaterialsReport {
  private readonly notify = inject(NotifyService);

  private readonly report = MANAGER_MATERIALS_REPORT;

  protected readonly province = this.report.province;
  /** "21/12/2026" — mốc chốt số liệu, đặt ngay trên bảng. */
  protected readonly snapshotAt = dateKeyLabel(this.report.snapshotAt);

  protected readonly metricColumns = MATERIAL_METRIC_COLUMNS;
  protected readonly metricIcons = METRIC_ICONS;
  protected readonly groupOptions = GROUP_OPTIONS;

  protected readonly levelOptions: SelectOption[] = MANAGER_MATERIALS_LEVELS.map((l) => ({
    value: l.id,
    label: l.name,
  }));
  /** Lựa chọn đang gõ dở — CHƯA áp dụng. */
  protected readonly draftLevel = signal<string | null>(null);
  protected readonly draftSchool = signal<string | null>(null);

  /** Ô "Trường" chỉ liệt kê trường thuộc cấp đang chọn ở ô bên trái. */
  protected readonly schoolOptions = computed<SelectOption[]>(() =>
    schoolsOfLevel(MANAGER_MATERIALS_SCHOOLS, this.draftLevel()).map((s) => ({
      value: s.id,
      label: s.name,
    })),
  );

  /** Bộ lọc ĐANG áp dụng cho bảng — chỉ đổi khi bấm "Tìm kiếm". */
  protected readonly filter = signal<ManagerMaterialsFilter>({ levelId: null, schoolId: null });

  protected readonly groupBy = signal<MaterialGroupBy>('school');

  /** Hai ô đang khác bộ lọc đã áp dụng — nút "Tìm kiếm" đổi sang màu chính. */
  protected readonly dirty = computed(() => {
    const f = this.filter();
    return this.draftLevel() !== f.levelId || this.draftSchool() !== f.schoolId;
  });

  /** Dòng GỐC khớp bộ lọc — nguồn của cả bảng, dải số liệu lẫn file xuất ra. */
  private readonly scopedRows = computed(() =>
    filterRows(MANAGER_MATERIALS_ROWS, this.filter(), MANAGER_MATERIALS_SCHOOLS),
  );

  protected readonly rows = computed(() =>
    buildRows(
      this.scopedRows(),
      this.groupBy(),
      MANAGER_MATERIALS_SCHOOLS,
      MANAGER_MATERIALS_SUBJECTS,
      MANAGER_MATERIALS_LEVELS,
    ),
  );

  protected readonly totals = computed(() => sumMetrics(this.scopedRows()));
  protected readonly scope = computed(() => countScope(this.scopedRows()));

  protected readonly groupMeta = computed(() => GROUP_META[this.groupBy()]);

  /** Nhãn của bộ lọc ĐANG áp dụng — dải phạm vi và tên file dùng chung. */
  private readonly labels = computed(() => {
    const f = this.filter();
    const name = (items: readonly { id: string; name: string }[], id: string | null) =>
      items.find((i) => i.id === id)?.name ?? ALL;
    return {
      level: name(MANAGER_MATERIALS_LEVELS, f.levelId),
      school: name(MANAGER_MATERIALS_SCHOOLS, f.schoolId),
    };
  });

  /**
   * Đổi cấp học ở ô bên trái.
   *
   * Trường đang chọn không thuộc cấp mới thì xoá luôn — để nguyên thì ô hiện
   * một trường không còn trong danh sách, bấm "Tìm kiếm" ra bảng rỗng, và
   * người dùng không hiểu vì sao.
   */
  protected changeLevel(levelId: string | null): void {
    this.draftLevel.set(levelId);
    const school = MANAGER_MATERIALS_SCHOOLS.find((s) => s.id === this.draftSchool());
    if (school && levelId && school.levelId !== levelId) this.draftSchool.set(null);
  }

  protected search(): void {
    this.filter.set({ levelId: this.draftLevel(), schoolId: this.draftSchool() });
  }

  /**
   * Gỡ CẢ bộ lọc, ăn ngay — chạy từ dấu × của ô "Trường".
   *
   * Người dùng chốt 2026-12-23 bỏ nút "Bỏ lọc" và dồn việc của nó vào dấu ×
   * đó. Nên hàm này xoá cả ô "Cấp học" chứ không chỉ ô trường: nó là "về lại
   * toàn Sở" một nhát, đúng như nút cũ.
   */
  protected clearFilter(): void {
    this.draftLevel.set(null);
    this.draftSchool.set(null);
    this.filter.set({ levelId: null, schoolId: null });
  }

  /**
   * Bấm tên một trường trên bảng → lọc ngay theo trường đó.
   *
   * Ghi vào CẢ `draft` lẫn `filter`: không ghi `draft` thì ô "Trường" vẫn
   * trống trong khi bảng đã lọc, và `dirty` bật sáng nút "Tìm kiếm" như thể
   * người dùng còn một thay đổi chưa áp dụng.
   *
   * KHÔNG đụng ô "Cấp học": trường vừa bấm nằm trong phạm vi đang xem nên nó
   * đã thoả cấp đang lọc; tự điền thêm cấp vào là thu hẹp phạm vi quá tay và
   * người dùng phải gỡ hai ô thay vì một.
   */
  protected selectSchool(schoolId: string): void {
    this.draftSchool.set(schoolId);
    this.filter.update((f) => ({ ...f, schoolId }));
  }

  /**
   * Xuất `.xlsx` — dựng lại đúng file Sở gửi cho phạm vi đang lọc.
   *
   * Luôn xuất dòng CHI TIẾT trường × môn, kể cả khi bảng đang gom theo
   * trường: xem `manager-materials-report-export.ts`.
   */
  protected exportExcel(): void {
    const rows = this.scopedRows();
    if (!rows.length) {
      this.notify.warning('Không có số liệu nào trong phạm vi đang lọc để xuất.');
      return;
    }
    const l = this.labels();
    const ctx: MaterialExportContext = {
      schools: MANAGER_MATERIALS_SCHOOLS,
      subjects: MANAGER_MATERIALS_SUBJECTS,
      levels: MANAGER_MATERIALS_LEVELS,
      levelLabel: l.level,
      schoolLabel: l.school,
      exportedAt: new Date(),
    };
    const bytes = buildXlsx(materialsReportSheet(rows, ctx));
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: XLSX_MIME }));
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName(ctx);
    a.click();
    URL.revokeObjectURL(url);
    this.notify.success(`Đã xuất ${rows.length} dòng số liệu ra file Excel.`);
  }
}
