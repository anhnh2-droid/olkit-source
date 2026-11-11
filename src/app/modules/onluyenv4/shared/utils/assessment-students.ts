import type { AssessmentStudentResult, StudentResultFilter } from '../models/assessment.types';
import { accountSlug } from './homeroom-format';

/**
 * Lọc bảng "Danh sách học sinh" của màn Quản lý bài — hàm thuần.
 *
 * Tìm theo tên HOẶC tài khoản, không phân biệt dấu; lọc theo đã nộp / chưa làm.
 */
export function filterStudentResults(
  students: readonly AssessmentStudentResult[],
  query: string,
  filter: StudentResultFilter,
): AssessmentStudentResult[] {
  const q = accountSlug(query);
  return students.filter(
    (s) =>
      (filter === 'all' || (filter === 'submitted') === s.submitted) &&
      (!q || accountSlug(s.name).includes(q) || accountSlug(s.account).includes(q)),
  );
}

/** Tỉ lệ làm đúng trung bình của CẢ lớp (chưa nộp tính 0), làm tròn %. */
export function averageCorrectRate(students: readonly AssessmentStudentResult[]): number {
  if (!students.length) return 0;
  return Math.round(students.reduce((sum, s) => sum + s.correctRate, 0) / students.length);
}

/** Tỉ lệ nộp bài, làm tròn %. */
export function submissionRate(submitted: number, total: number): number {
  return total > 0 ? Math.round((submitted / total) * 100) : 0;
}
