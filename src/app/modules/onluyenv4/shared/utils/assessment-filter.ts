import type {
  AssessmentClass,
  AssessmentFilters,
  AssessmentStatus,
  AssessmentTask,
} from '../models/assessment.types';
import { accountSlug } from './homeroom-format';

/**
 * Lọc bảng kanban màn Kiểm tra, đánh giá — hàm thuần.
 *
 * Ba bộ lọc cộng dồn: Khối lọc CỘT, từ khoá và Trạng thái lọc THẺ. Khi đang lọc
 * thẻ, cột không còn thẻ nào bị bỏ (không để một dải cột rỗng); khi không lọc
 * thẻ, lớp chưa giao bài vẫn hiện để giáo viên thấy lớp đó trống.
 */

/** Hạn nộp đã qua. */
export function isOverdue(task: AssessmentTask, now: Date): boolean {
  return task.dueAt.getTime() < now.getTime();
}

/** Bài chấm tay còn bài đã nộp chưa chấm. */
export function needsGrading(task: AssessmentTask): boolean {
  return task.graded !== null && task.graded < task.submitted;
}

export function matchesStatus(
  task: AssessmentTask,
  status: AssessmentStatus | null,
  now: Date,
): boolean {
  switch (status) {
    case null:
      return true;
    case 'open':
      return !isOverdue(task, now);
    case 'closed':
      return isOverdue(task, now);
    case 'needs-grading':
      return needsGrading(task);
  }
}

export function filterAssessmentClasses(
  classes: readonly AssessmentClass[],
  filters: AssessmentFilters,
  now: Date,
): AssessmentClass[] {
  const q = accountSlug(filters.query);
  const filteringTasks = q !== '' || filters.status !== null;
  return classes
    .filter((c) => filters.grade === null || c.grade === filters.grade)
    .map((c) => ({
      ...c,
      tasks: c.tasks.filter(
        (t) => (!q || accountSlug(t.title).includes(q)) && matchesStatus(t, filters.status, now),
      ),
    }))
    .filter((c) => !filteringTasks || c.tasks.length > 0);
}

/** Các khối có lớp, lớn → nhỏ — lựa chọn của bộ lọc "Khối". */
export function gradeOptions(classes: readonly AssessmentClass[]): number[] {
  return [...new Set(classes.map((c) => c.grade))].sort((a, b) => b - a);
}
