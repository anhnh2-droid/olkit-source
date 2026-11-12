import { Injectable, signal } from '@angular/core';
import type {
  DeadlineExtension,
  ReportAssignment,
  StudentExtension,
} from '../../shared/models/assignment-report.types';
import { applyExtensions } from '../../shared/utils/deadline-extension';

/**
 * Các lần gia hạn toàn lớp trong phiên — chung cho Báo cáo bài tập và Chi tiết bài tập,
 * nên gia hạn ở màn này thì màn kia thấy ngay hạn mới.
 *
 * Bản mẫu chưa gọi API: chỉ giữ trong bộ nhớ, tải lại trang là mất.
 */
@Injectable({ providedIn: 'root' })
export class DeadlineExtensionStore {
  private readonly byId = signal<Record<string, DeadlineExtension>>({});
  readonly extensions = this.byId.asReadonly();

  private readonly byStudent = signal<StudentExtension[]>([]);
  /** Các lần gia hạn riêng cho học sinh chưa làm (popup Figma `181:2460`). */
  readonly studentExtensions = this.byStudent.asReadonly();

  saveStudents(ext: StudentExtension): void {
    this.byStudent.update((list) => [...list, ext]);
  }

  save(ext: DeadlineExtension): void {
    this.byId.update((m) => ({ ...m, [ext.assignmentId]: ext }));
  }

  /** Đọc trong `computed()` để tự cập nhật khi có lần gia hạn mới. */
  apply(list: readonly ReportAssignment[]): ReportAssignment[] {
    return applyExtensions(list, this.byId());
  }
}
