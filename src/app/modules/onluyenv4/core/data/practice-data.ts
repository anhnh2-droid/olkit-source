import PRACTICE from './practice.json';
import { TEST_SUBJECTS } from './subjects-data';
import type { PracticeCourse } from '../../shared/models/practice.types';

/** Thứ tự môn trong nhóm Tự học: mã môn → vị trí. */
const SUBJECT_ORDER = new Map(TEST_SUBJECTS.map((subject, i) => [subject.id, i]));

/**
 * Dữ liệu mẫu gói tự luyện — mỗi môn đúng một gói. CHƯA CÓ API: thay nguồn
 * `PRACTICE` bằng dữ liệu thật là xong, các màn không phải sửa.
 *
 * Xếp theo ĐÚNG thứ tự `TEST_SUBJECTS` — cùng cách làm với `COURSE_ITEMS` của
 * màn Bài giảng, vì ba màn con của nhóm Tự học phải xếp môn giống nhau; xếp
 * khác thì người học tưởng là ba danh mục khác nhau.
 *
 * Gói của môn LẠ (không có trong `TEST_SUBJECTS`) bị LOẠI chứ không dồn xuống
 * cuối: màn không có chỗ đứng cho môn đó, để lại thì ra một thẻ không ai giải
 * thích được.
 *
 * ĐỘ PHỦ của dữ liệu mẫu — đây là lý do các số trông lệch nhau:
 * - Sinh học: `practicedCount` 0 → nút "Luyện ngay", thanh rỗng;
 * - Tiếng Anh: đã luyện hết → 100%, thanh đổi sang màu "xong";
 * - bốn môn cuối `hasPackage: false` → nhánh khoá, đúng bốn môn khoá của màn
 *   Bài giảng và cột môn màn Kiểm tra.
 */
export const PRACTICE_COURSES: PracticeCourse[] = (PRACTICE as PracticeCourse[])
  .filter((course) => SUBJECT_ORDER.has(course.subjectId))
  .sort((a, b) => SUBJECT_ORDER.get(a.subjectId)! - SUBJECT_ORDER.get(b.subjectId)!);
