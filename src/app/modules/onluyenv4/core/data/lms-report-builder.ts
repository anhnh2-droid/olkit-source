import raw from './lms-report.json';
import { TEST_SUBJECTS } from './subjects-data';
import type {
  LmsMaterial,
  LmsReportOption,
  LmsReportTeacher,
} from '../../shared/models/lms-report.types';

/**
 * Đọc dữ liệu màn **Báo cáo học liệu số** từ `lms-report.json`.
 *
 * File này KHÔNG tính gì — không sinh số, không nhân hệ số. JSON ghi sao thì
 * màn hiện vậy, nên mở JSON là biết ngay bảng ra số nào. Việc lọc và đếm theo
 * giáo viên nằm ở `shared/utils/lms-report-query.ts` (hàm thuần, có spec).
 *
 * Môn học dùng CHUNG `subjects-data.ts` thay vì chép lại danh sách: hai nơi
 * cùng giữ 12 môn thì sớm muộn lệch nhau một cái tên, và không ai thấy cho tới
 * lúc đặt hai màn cạnh nhau.
 */

/** Trường đang đăng nhập — hiện ở dải thông tin trên bảng. */
export const LMS_REPORT_SCHOOL: { readonly id: string; readonly name: string } = raw.school;

/** Niên khoá của số liệu, ví dụ `2026 - 2027`. */
export const LMS_REPORT_SCHOOL_YEAR: string = raw.schoolYear;

/** 12 môn THPT — thứ tự theo `subjects.json`. */
export const LMS_REPORT_SUBJECTS: readonly LmsReportOption[] = TEST_SUBJECTS.map((s) => ({
  id: s.id,
  name: s.name,
}));

/** Khối 10 · 11 · 12. */
export const LMS_REPORT_GRADES: readonly LmsReportOption[] = raw.grades;

/** Danh sách giáo viên, xếp sẵn theo tên tiếng Việt (A → Z) như bảng mặc định. */
export const LMS_REPORT_TEACHERS: readonly LmsReportTeacher[] = [...raw.teachers].sort((a, b) =>
  a.name.localeCompare(b.name, 'vi'),
);

/**
 * TỪNG học liệu số — nguồn duy nhất cho cả màn danh sách lẫn màn chi tiết.
 *
 * Đối chứng ngay lúc đọc: `department` ⟹ `school`. Sai bất biến này thì bảng
 * tổng hiện "cấp sở 9 / cấp trường 4" — vô nghĩa mà không màn nào bắt được,
 * nên chặn ở cửa vào thay vì để lọt xuống giao diện.
 */
export const LMS_REPORT_MATERIALS: readonly LmsMaterial[] = raw.materials.map((m) => {
  if (m.department && !m.school) {
    throw new Error(
      `lms-report.json: học liệu ${m.id} đạt cấp sở nhưng chưa qua cấp trường ` +
        `— vi phạm bất biến department ⟹ school.`,
    );
  }
  return m;
});
