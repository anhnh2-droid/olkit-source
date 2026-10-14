import {
  ASSESSMENT_SOURCE_LABELS,
  type AssessmentClass,
  type AssessmentClassSource,
} from '../../shared/models/assessment.types';
import ASSESSMENTS from './assessments.json';

const HOUR_MS = 3_600_000;

/**
 * Bộ đọc dữ liệu mẫu màn Kiểm tra, đánh giá.
 *
 * JSON ghi ĐỘ LỆCH giờ (`assignedHoursAgo`, `dueInHours`) — đổi ra `Date` theo
 * `now` lúc đọc, để bài "còn hạn" luôn còn hạn dù mở màn tháng nào. Nối backend
 * thì thay hàm này bằng service gọi `ApiService`, component không phải sửa.
 */
export function assessmentClasses(now = new Date()): AssessmentClass[] {
  const t = now.getTime();
  return (ASSESSMENTS.classes as AssessmentClassSource[]).map((c) => ({
    id: c.id,
    name: c.name,
    grade: c.grade,
    subject: c.subject,
    tasks: c.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      source: task.source,
      sourceLabel: task.sourceLabel ?? ASSESSMENT_SOURCE_LABELS[task.source],
      assignedAt: new Date(t - task.assignedHoursAgo * HOUR_MS),
      dueAt: new Date(t + task.dueInHours * HOUR_MS),
      submitted: task.submitted,
      total: task.total,
      graded: task.graded ?? null,
    })),
  }));
}
