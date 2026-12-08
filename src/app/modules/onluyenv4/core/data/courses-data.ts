import COURSES from './courses.json';
import { TEST_SUBJECTS } from './subjects-data';
import type { CourseItem } from '../../shared/models/course.types';

/** Thứ tự môn trong cột môn học của nhóm Tự học: mã môn → vị trí. */
const SUBJECT_ORDER = new Map(TEST_SUBJECTS.map((subject, i) => [subject.id, i]));

/**
 * Dữ liệu mẫu khoá học của nhóm Tự học — mỗi môn đúng một khoá. CHƯA CÓ API:
 * thay nguồn `COURSES` bằng dữ liệu thật là xong, các màn không phải sửa.
 *
 * Xếp theo ĐÚNG thứ tự `TEST_SUBJECTS` (cột môn học của màn Danh sách đề dùng
 * chung thứ tự này) chứ không theo thứ tự xuất hiện trong `courses.json` —
 * hai màn xếp môn khác nhau thì người học tưởng là hai danh mục khác nhau.
 *
 * Khoá của môn LẠ (không có trong `TEST_SUBJECTS`) bị LOẠI chứ không dồn
 * xuống cuối: màn không có icon lẫn chỗ đứng cho môn đó, để lại thì ra một
 * thẻ không ai giải thích được.
 */
export const COURSE_ITEMS: CourseItem[] = (COURSES as CourseItem[])
  .filter((course) => SUBJECT_ORDER.has(course.subjectId))
  .sort((a, b) => SUBJECT_ORDER.get(a.subjectId)! - SUBJECT_ORDER.get(b.subjectId)!);
