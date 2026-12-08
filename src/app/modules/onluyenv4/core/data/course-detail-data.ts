import raw from './course-detail.json';
import { COURSE_ITEMS } from './courses-data';
import { TEST_SUBJECTS } from './subjects-data';
import type {
  CourseBookSeries,
  CourseChapter,
  CourseDetail,
  CourseLessonKind,
} from '../../shared/models/course-detail.types';
import {
  COURSE_LESSON_KINDS,
  COURSE_LESSON_KIND_META,
} from '../../shared/models/course-lesson-kind';

/**
 * Khoá học MẪU của nhóm Tự học — nguồn cho màn
 * `/onluyenv4/self-study/lessons/course-detail`. CHƯA CÓ API: đổi nguồn ở file
 * này là xong, các component không phải sửa.
 *
 * ## MỘT khoá mẫu cho cả 12 môn, một đường dẫn duy nhất
 *
 * Quyết 2026-12-08 (người dùng): màn chi tiết chỉ cần MỘT bộ nội dung mẫu đầy
 * đủ, dùng chung một đường dẫn cho mọi môn — không mã khoá trên URL, không
 * bảng tra theo môn. Mọi thẻ ở màn danh sách trỏ về cùng một chỗ.
 *
 * Bỏ theo hai đợt, cùng ngày:
 *   1. `defaultOutline` + chỗ trống `{subject}` sinh 11 mục lục kiểu "Chương
 *      1. Kiến thức nền tảng Vật lí 12" — 11 bộ dữ liệu chỉ khác nhau ở tên
 *      môn thay vào.
 *   2. Bảng `COURSE_DETAILS` 12 phần tử và tham số `:courseId` — 12 bản ghi
 *      chỉ khác nhau ở tên khoá, ảnh bìa và tiền tố mã.
 *
 * HỆ QUẢ phải biết: bấm thẻ "Vật lí 12" cũng mở ra khoá mẫu này, nên tiêu đề
 * trong mục lục là "Toán - Lớp 12 - KNTT" chứ không phải tên môn vừa bấm.
 * Đây là màn mẫu, chưa phải nội dung thật.
 *
 * Khi có nội dung thật theo từng môn: trả `:courseId` lại cho đường dẫn, đổi
 * `COURSE_DETAIL` thành bảng tra hoặc gọi API — chỗ sửa nằm gọn trong file
 * này và trong `self-study.routes.ts`.
 *
 * ## Vì sao JSON chỉ ghi TÊN, không ghi đủ mọi trường
 *
 * Sai một `id` thì mục lục im lặng trỏ nhầm bài. JSON vì vậy chỉ giữ TÊN
 * chương · bài · mục (phần duy nhất con người phải đọc), còn `id`, thời lượng
 * và trạng thái đã học do file này SINH theo chỉ số — không `Math.random()`,
 * nên tải lại trang ra đúng dữ liệu cũ.
 *
 * ## Mốc "đã học" 40%
 *
 * Dữ liệu mẫu phải có CẢ hai trạng thái trong cùng một màn, nếu không thì
 * dấu tích xanh (hoặc nhánh không có dấu tích) chẳng bao giờ ai thấy. Lấy 40%
 * số mục đầu tiên là đã học: mục lục luôn có một đoạn xanh ở trên và một đoạn
 * chưa học ở dưới, ở mọi khoá.
 *
 * ## Mục lục mẫu có ĐỦ BẢY loại mục (người dùng 2026-12-08)
 *
 * Video · Tự luyện · Kiểm tra · Tài liệu · Tương tác · Speaking · Media —
 * mỗi loại ít nhất một mục, xếp vào đúng chỗ hợp lý của bài Toán 12 chứ không
 * dồn thành một "bài trưng bày". Màn mẫu là chỗ DUY NHẤT xem được bảy icon
 * cạnh nhau, nên ca thử `course-detail-data.spec.ts` khoá điều kiện này lại:
 * thiếu một loại thì icon của loại đó không ai nhìn thấy bao giờ.
 *
 * Tên mục của năm loại mới mở đầu bằng chính tên loại ("Kiểm tra 15 phút…",
 * "Media: …") — từ lúc gỡ chip loại mục ở mục lục, icon là dấu hiệu duy nhất,
 * mà đây là màn mẫu để NHÌN cho biết có những dạng nào.
 */

/** Phần mục lục đọc thẳng từ JSON — chỉ có tên, chưa có id. */
interface RawLesson {
  title: string;
  kind: string;
}
interface RawUnit {
  title: string;
  lessons: RawLesson[];
}
interface RawChapter {
  title: string;
  units: RawUnit[];
}

/** Tỉ lệ mục học đã xong trong dữ liệu mẫu. */
const COMPLETED_RATIO = 0.4;

/**
 * Thời lượng video mẫu: 8–22 phút, suy từ vị trí nên tải lại không đổi.
 *
 * Chỉ loại CÓ trình phát mới có thời lượng (`hasPlayer`). Sáu loại kia để `0`
 * — gán số cho mục tự luyện hay tài liệu thì chẳng chỗ nào vẽ nó ra, chỉ còn
 * là một con số sai nằm trong dữ liệu chờ ai đó tin theo.
 */
function durationOf(kind: CourseLessonKind, chapter: number, unit: number, lesson: number): number {
  if (!COURSE_LESSON_KIND_META[kind].hasPlayer) return 0;
  return 8 * 60 + ((chapter * 7 + unit * 13 + lesson * 29) % 15) * 61;
}

/**
 * `kind` trong JSON là chuỗi tự do (JSON không có kiểu liên hợp), nên phải
 * chốt lại ở đây. Giá trị lạ về `video` thay vì làm vỡ màn: một mục gõ sai
 * loại thì tệ nhất là hiện icon video, còn ném lỗi sẽ mất cả mục lục.
 *
 * Đối chiếu với `COURSE_LESSON_KINDS` chứ không liệt kê lại bảy chuỗi ở đây:
 * thêm loại thứ tám thì chỉ phải khai một chỗ.
 */
function kindOf(value: string): CourseLessonKind {
  return COURSE_LESSON_KINDS.includes(value as CourseLessonKind)
    ? (value as CourseLessonKind)
    : 'video';
}

/** `C12` → `Lớp 12`. Mã lạ giữ nguyên để không bịa ra khối không có thật. */
function gradeLabel(gradeId: string): string {
  const match = /^C(\d+)$/.exec(gradeId);
  return match ? `Lớp ${match[1]}` : gradeId;
}

const BOOK_SERIES = raw.bookSeries as CourseBookSeries[];
/** Mục lục mẫu DÙNG CHUNG cho mọi khoá — xem chú thích đầu file. */
const OUTLINE = raw.outline as RawChapter[];

/** Khoá dùng làm mẫu — lấy tên và ảnh bìa từ thẻ cùng mã ở màn danh sách. */
const SAMPLE_COURSE_ID = 'math';

/**
 * Dựng cây chương → bài → mục, kèm mã và trạng thái đã học.
 *
 * Mã KHÔNG mang tiền tố mã khoá (`c1-u1-l1`, không phải `math-c1-u1-l1`): cả
 * app chỉ có một khoá mẫu, thêm tiền tố chỉ làm `?lesson=` dài ra mà không
 * phân biệt thêm được gì.
 */
function buildChapters(source: RawChapter[]): CourseChapter[] {
  const total = source.reduce(
    (sum, chapter) => sum + chapter.units.reduce((n, unit) => n + unit.lessons.length, 0),
    0,
  );
  const completedUntil = Math.floor(total * COMPLETED_RATIO);
  let index = 0;

  return source.map((chapter, ci) => ({
    id: `c${ci + 1}`,
    order: ci + 1,
    title: chapter.title,
    units: chapter.units.map((unit, ui) => ({
      id: `c${ci + 1}-u${ui + 1}`,
      title: unit.title,
      lessons: unit.lessons.map((lesson, li) => {
        const kind = kindOf(lesson.kind);
        return {
          id: `c${ci + 1}-u${ui + 1}-l${li + 1}`,
          title: lesson.title,
          kind,
          durationSeconds: durationOf(kind, ci + 1, ui + 1, li + 1),
          completed: index++ < completedUntil,
        };
      }),
    })),
  }));
}

function buildSample(): CourseDetail {
  const course = COURSE_ITEMS.find((c) => c.id === SAMPLE_COURSE_ID);
  const subject = TEST_SUBJECTS.find((s) => s.id === course?.subjectId);
  const subjectName = subject?.name ?? 'Toán';
  const series = BOOK_SERIES.find((s) => s.id === raw.defaultBookSeriesId) ?? BOOK_SERIES[0];

  return {
    id: SAMPLE_COURSE_ID,
    subjectId: course?.subjectId ?? '',
    subjectName,
    title: `${subjectName} - ${gradeLabel(subject?.gradeId ?? '')} - ${series.shortName}`,
    coverUrl: course?.thumbnailUrl ?? null,
    bookSeriesId: series.id,
    bookSeries: BOOK_SERIES,
    chapters: buildChapters(OUTLINE),
  };
}

/**
 * Khoá học mẫu — nguồn DUY NHẤT của màn chi tiết.
 *
 * Một hằng, không phải bảng tra theo mã khoá: màn chi tiết dùng chung một
 * đường dẫn cho mọi môn nên không còn mã khoá nào để tra (xem chú thích đầu
 * file). Nối API thì thay hàm dựng ở đây.
 */
export const COURSE_DETAIL: CourseDetail = buildSample();
