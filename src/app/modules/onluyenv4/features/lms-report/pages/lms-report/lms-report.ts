import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlIcon } from '@edmicro/olkit-icons';
import {
  LMS_REPORT_GRADES,
  LMS_REPORT_MATERIALS,
  LMS_REPORT_SCHOOL,
  LMS_REPORT_SCHOOL_YEAR,
  LMS_REPORT_SUBJECTS,
  LMS_REPORT_TEACHERS,
} from '../../../../core/data/lms-report-builder';
import { NotifyService } from '../../../../core/services/notify.service';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import type {
  LmsReportFilter,
  LmsReportOption,
  LmsReportRow,
} from '../../../../shared/models/lms-report.types';
import { XLSX_MIME, buildXlsx } from '../../../../shared/utils/xlsx';
import {
  lmsExportFileName,
  lmsReportSheet,
  type LmsExportContext,
} from '../../../../shared/utils/lms-report-export';
import { buildReportRows } from '../../../../shared/utils/lms-report-query';
import { TeacherTable } from './teacher-table/teacher-table';

/** Nhãn khi một ô lọc để trống — dùng chung cho dải tóm tắt và file xuất. */
const ALL = 'Tất cả';

/** `ol-select` nhận `{ value, label }`; hai ô lọc đều dựng từ cùng một hàm. */
const toOptions = (items: readonly LmsReportOption[]): SelectOption[] =>
  items.map((i) => ({ value: i.id, label: i.name }));

/**
 * Báo cáo học liệu số — `/onluyenv4/lms-report`, vai Quản trị trường.
 *
 * Thống kê học liệu số mà giáo viên trong trường biên soạn, xếp theo GIÁO
 * VIÊN: mỗi dòng một thầy cô với ba con số **đã tạo · cấp trường · cấp sở**.
 * Cùng bố cục với màn thống kê bài giảng số (ảnh thiết kế người dùng gửi
 * 02/12/2026), chỉ đổi đối tượng đếm từ bài giảng sang học liệu.
 *
 * ## Bộ lọc chỉ ăn khi bấm "Tìm kiếm"
 *
 * Hai ô chọn ghi vào `draft`, nút "Tìm kiếm" mới chép sang `filter` — đúng như
 * thiết kế. Lọc ngay lúc chọn thì đổi cả hai tiêu chí là bảng tính lại hai
 * lần, và người dùng thấy bảng nhấp nháy giữa chừng; có nút thì họ chọn xong
 * mới xem. Đổi lại: `draft` khác `filter` thì nút sáng lên để không ai tưởng
 * mình đã lọc rồi (xem `dirty`).
 *
 * ## Giáo viên không có học liệu vẫn còn dòng
 *
 * Bảng liệt kê ĐỦ giáo viên của trường, ai chưa soạn thì ba cột là 0 — màn này
 * sinh ra để quản trị thấy ai chưa làm, giấu họ đi là mất đúng thông tin cần.
 */
@Component({
  selector: 'app-lms-report',
  standalone: true,
  imports: [OlButton, OlIcon, OlSelect, PageHeader, TeacherTable],
  templateUrl: './lms-report.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LmsReport {
  private readonly notify = inject(NotifyService);

  private readonly school = LMS_REPORT_SCHOOL;
  private readonly schoolYear = LMS_REPORT_SCHOOL_YEAR;

  protected readonly subjectOptions = toOptions(LMS_REPORT_SUBJECTS);
  protected readonly gradeOptions = toOptions(LMS_REPORT_GRADES);

  /** Lựa chọn đang gõ dở trên hai ô — CHƯA áp dụng. */
  protected readonly draftSubject = signal<string | null>(null);
  protected readonly draftGrade = signal<string | null>(null);

  /** Bộ lọc ĐANG áp dụng cho bảng — chỉ đổi khi bấm "Tìm kiếm". */
  protected readonly filter = signal<LmsReportFilter>({ subjectId: null, gradeId: null });

  /** Hai ô đang khác bộ lọc đã áp dụng — nút "Tìm kiếm" đổi sang màu chính. */
  protected readonly dirty = computed(() => {
    const f = this.filter();
    return this.draftSubject() !== f.subjectId || this.draftGrade() !== f.gradeId;
  });

  protected readonly rows = computed(() =>
    buildReportRows(LMS_REPORT_TEACHERS, LMS_REPORT_MATERIALS, this.filter()),
  );

  /** Nhãn của bộ lọc ĐANG áp dụng — dải tóm tắt và file xuất dùng chung. */
  private readonly labels = computed(() => {
    const f = this.filter();
    const name = (items: readonly LmsReportOption[], id: string | null) =>
      items.find((i) => i.id === id)?.name ?? ALL;
    return {
      subject: name(LMS_REPORT_SUBJECTS, f.subjectId),
      grade: name(LMS_REPORT_GRADES, f.gradeId),
    };
  });

  protected search(): void {
    this.filter.set({ subjectId: this.draftSubject(), gradeId: this.draftGrade() });
  }

  /** Xuất `.xlsx` ĐÚNG các dòng đang lọc — số trong file khớp số trên bảng. */
  protected exportExcel(): void {
    this.download(this.rows(), this.exportContext());
  }

  /** ⋯ › "Xuất báo cáo giáo viên" — cùng mẫu sheet, chỉ một dòng. */
  protected exportTeacher(row: LmsReportRow): void {
    this.download([row], this.exportContext());
  }

  private exportContext(): LmsExportContext {
    const l = this.labels();
    return {
      schoolName: this.school.name,
      schoolYear: this.schoolYear,
      subjectLabel: l.subject,
      gradeLabel: l.grade,
      exportedAt: new Date(),
    };
  }

  private download(rows: readonly LmsReportRow[], ctx: LmsExportContext): void {
    if (!rows.length) {
      this.notify.warning('Không có giáo viên nào trong phạm vi đang lọc để xuất.');
      return;
    }
    const bytes = buildXlsx(lmsReportSheet(rows, ctx));
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: XLSX_MIME }));
    const a = document.createElement('a');
    a.href = url;
    a.download = lmsExportFileName(ctx);
    a.click();
    URL.revokeObjectURL(url);
  }
}
