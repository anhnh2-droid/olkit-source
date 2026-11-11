import { Injectable, signal } from '@angular/core';
import { assessmentClasses } from '../data/assessments-data';
import type {
  AssessmentClass,
  AssessmentSchedule,
  AssessmentTaskRef,
} from '../../shared/models/assessment.types';

/**
 * Bài đã giao của giáo viên — MỘT nguồn cho kanban, dạng bảng và màn Quản lý
 * bài. Gia hạn ở màn nào thì màn khác thấy ngay. Trạng thái phiên, trong bộ
 * nhớ (chưa có API lưu); nối backend thì `reschedule` gọi `ApiService`.
 */
@Injectable({ providedIn: 'root' })
export class AssessmentStore {
  /** Mốc "bây giờ" cố định lúc nạp — mọi màn so hạn cùng một gốc. */
  readonly now = new Date();
  private readonly state = signal<AssessmentClass[]>(assessmentClasses(this.now));

  readonly classes = this.state.asReadonly();

  find(taskId: string): AssessmentTaskRef | null {
    for (const klass of this.state()) {
      const task = klass.tasks.find((t) => t.id === taskId);
      if (task) return { klass, task };
    }
    return null;
  }

  /** Ghi lịch mới của popup Gia hạn. Bài không tồn tại → bỏ qua, trả `false`. */
  reschedule(taskId: string, schedule: AssessmentSchedule): boolean {
    if (!this.find(taskId)) return false;
    this.state.update((classes) =>
      classes.map((c) => ({
        ...c,
        tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, ...schedule } : t)),
      })),
    );
    return true;
  }
}
