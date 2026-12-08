import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlIcon } from '@edmicro/olkit-icons';
import {
  LMS_REPORT_MATERIALS,
  LMS_REPORT_TEACHERS,
} from '../../../../core/data/lms-report-builder';
import { HeaderSlotStore } from '../../../../core/services/header-slot.store';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { findTeacher, materialsOfTeacher } from '../../../../shared/utils/lms-report-query';

/** Ô "Số lượng xem" — các cỡ trang cho chọn. */
const PAGE_SIZES: SelectOption[] = [10, 20, 50].map((n) => ({ value: n, label: String(n) }));

/**
 * Học liệu số của một giáo viên — `/onluyenv4/lms-report/:teacherId`.
 *
 * Mở từ bảng ở `/onluyenv4/lms-report`: bấm tên giáo viên, hoặc menu ⋯ › "Xem
 * học liệu đã tạo". Bảng liệt kê TỪNG học liệu kèm hai cột duyệt dùng chung và
 * số tiết — bố cục theo ảnh thiết kế người dùng gửi 02/12/2026.
 *
 * ## Số ở đây phải khớp bảng tổng
 *
 * Cả hai màn đọc cùng `LMS_REPORT_MATERIALS` và dùng chung `matchesFilter`:
 * đếm dòng ở màn này ra đúng con số "Học liệu đã tạo" của thầy cô đó ở bảng
 * tổng. Dựng riêng một nguồn cho màn chi tiết thì hai bên trôi khỏi nhau, và
 * người dùng là người phát hiện ra chứ không phải test.
 *
 * ## Không mang bộ lọc Môn · Khối từ màn trước sang
 *
 * Mở chi tiết là để xem HẾT học liệu của thầy cô, nên màn này không lọc.
 * `materialsOfTeacher` vẫn nhận tham số lọc (mặc định "mọi giá trị") để sau
 * này nối bộ lọc vào mà không phải sửa hàm.
 *
 * ## Mã giáo viên lạ
 *
 * Gõ tay một URL sai thì `teacher` là `null` — hiện `app-page-state` kèm lối
 * quay lại, không phải trang trắng hay lỗi đỏ ở console.
 */
@Component({
  selector: 'app-teacher-materials',
  standalone: true,
  imports: [NgTemplateOutlet, OlButton, OlIcon, OlPagination, OlSelect, PageState, RouterLink],
  templateUrl: './teacher-materials.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherMaterials {
  /** Mã giáo viên trên URL — Router gán thẳng (`withComponentInputBinding`). */
  readonly teacherId = input.required<string>();

  private readonly router = inject(Router);

  protected readonly pageSizes = PAGE_SIZES;

  protected readonly teacher = computed(() => findTeacher(LMS_REPORT_TEACHERS, this.teacherId()));

  protected readonly materials = computed(() =>
    materialsOfTeacher(LMS_REPORT_MATERIALS, this.teacherId()),
  );

  protected readonly pageSize = signal(10);

  /** Về trang 1 khi đổi giáo viên hoặc đổi cỡ trang — trang cũ có thể rỗng. */
  protected readonly page = linkedSignal({
    source: () => ({ id: this.teacherId(), size: this.pageSize() }),
    computation: () => 1,
  });

  protected readonly view = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.materials()
      .slice(start, start + this.pageSize())
      .map((material, i) => ({ material, index: start + i + 1 }));
  });

  /** "1–10 trong 11" — đúng chữ ở góc phải chân bảng của bản thiết kế. */
  protected readonly info = computed(() => {
    const total = this.materials().length;
    if (!total) return '0 học liệu';
    const from = (this.page() - 1) * this.pageSize() + 1;
    return `${from}–${Math.min(from + this.pageSize() - 1, total)} trong ${total}`;
  });

  constructor() {
    const header = inject(HeaderSlotStore);
    const destroyRef = inject(DestroyRef);
    header.setBack({ label: 'Báo cáo học liệu số', onBack: () => this.goBack() }, destroyRef);
    header.setCrumb(() => this.teacher()?.name ?? 'Giáo viên', destroyRef);
  }

  protected goBack(): void {
    void this.router.navigate(['/onluyenv4/lms-report']);
  }

  protected setPageSize(size: number): void {
    this.pageSize.set(size);
  }
}
