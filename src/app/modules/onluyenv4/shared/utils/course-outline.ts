import type { CourseDetail, CourseLessonRef } from '../models/course-detail.types';

/**
 * Hàm thuần cho mục lục khoá học — màn
 * `/onluyenv4/self-study/lessons/course-detail`.
 *
 * Mục lục là cây ba tầng (chương → bài → mục), nhưng trình phát lại làm việc
 * trên MỘT danh sách phẳng: "mục đang mở", "mục kế tiếp", "đã học bao nhiêu
 * phần trăm". Duỗi cây một lần ở đây rồi dùng lại, thay vì mỗi chỗ tự lồng ba
 * vòng `for`.
 */

/** Duỗi mục lục thành danh sách phẳng, giữ nguyên thứ tự đọc của màn. */
export function flattenLessons(detail: CourseDetail | null): CourseLessonRef[] {
  if (!detail) return [];
  const flat: CourseLessonRef[] = [];
  for (const chapter of detail.chapters) {
    for (const unit of chapter.units) {
      for (const lesson of unit.lessons) {
        flat.push({ lesson, unit, chapter, index: flat.length });
      }
    }
  }
  return flat;
}

/**
 * Mục đang mở. `lessonId` rỗng hoặc lạ (đường dẫn cũ, mục đã gỡ) thì về mục
 * ĐẦU TIÊN chứ không trả `null`: màn luôn phải có gì đó để phát, còn hơn một
 * khung trống không giải thích được.
 */
export function activeLesson(
  lessons: readonly CourseLessonRef[],
  lessonId: string,
): CourseLessonRef | null {
  if (lessons.length === 0) return null;
  return lessons.find((ref) => ref.lesson.id === lessonId) ?? lessons[0];
}

/** Mục liền kề theo `step` (−1 bài trước, +1 bài sau); hết danh sách thì `null`. */
export function siblingLesson(
  lessons: readonly CourseLessonRef[],
  lessonId: string,
  step: -1 | 1,
): CourseLessonRef | null {
  const current = activeLesson(lessons, lessonId);
  if (!current) return null;
  return lessons[current.index + step] ?? null;
}

/**
 * Phần trăm mục đã học, làm tròn xuống. Khoá rỗng trả `0` — chia cho 0 ra
 * `NaN`, mà `NaN%` trên thanh tiến trình là một thanh không vẽ gì cả.
 */
export function coursePercent(lessons: readonly CourseLessonRef[]): number {
  if (lessons.length === 0) return 0;
  const done = lessons.filter((ref) => ref.lesson.completed).length;
  return Math.floor((done / lessons.length) * 100);
}

/**
 * Giây → đồng hồ của trình phát: `16:43`, và `1:02:03` khi quá một giờ.
 *
 * Phút KHÔNG đệm số 0 ở dạng ngắn (`6:05` chứ không `06:05`) — đúng như mọi
 * trình phát video; nhưng ở dạng có giờ thì phút PHẢI đệm, vì `1:2:03` đọc ra
 * nghĩa khác. Giá trị âm hoặc không phải số về `0:00`.
 */
export function formatPlayerTime(seconds: number): string {
  const total = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${minutes}:${pad(secs)}`;
}
