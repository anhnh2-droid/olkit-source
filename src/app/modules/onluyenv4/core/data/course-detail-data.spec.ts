import { describe, expect, it } from 'vitest';
import { COURSE_DETAIL } from './course-detail-data';
import { flattenLessons } from '../../shared/utils/course-outline';
import {
  COURSE_LESSON_KINDS,
  COURSE_LESSON_KIND_META,
} from '../../shared/models/course-lesson-kind';

/**
 * MỘT khoá mẫu cho cả 12 môn, dùng chung một đường dẫn (quyết 2026-12-08).
 * Bảng tra theo mã khoá và khung sinh mục lục theo môn (`{subject}`) đã gỡ.
 */
describe('COURSE_DETAIL', () => {
  const lessons = flattenLessons(COURSE_DETAIL);

  it('đối chứng dương: mục lục mẫu đủ 3 chương · 7 bài · 36 mục', () => {
    expect(COURSE_DETAIL.title).toBe('Toán - Lớp 12 - KNTT');
    expect(COURSE_DETAIL.chapters).toHaveLength(3);
    expect(COURSE_DETAIL.chapters.flatMap((c) => c.units)).toHaveLength(7);
    expect(lessons).toHaveLength(36);
    expect(COURSE_DETAIL.chapters[0].units[0].title).toBe(
      'Bài 1. Tính đơn điệu và cực trị của hàm số',
    );
  });

  it('mọi mã (chương · bài · mục) là DUY NHẤT', () => {
    const ids: string[] = [];
    for (const chapter of COURSE_DETAIL.chapters) {
      ids.push(chapter.id);
      for (const unit of chapter.units) {
        ids.push(unit.id);
        for (const lesson of unit.lessons) ids.push(lesson.id);
      }
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  /**
   * Chỉ có một khoá nên mã không cần tiền tố mã khoá — thêm vào chỉ làm
   * `?lesson=` dài ra mà không phân biệt thêm được gì.
   */
  it('mã mục gọn, KHÔNG mang tiền tố mã khoá', () => {
    expect(COURSE_DETAIL.chapters[0].units[0].lessons[0].id).toBe('c1-u1-l1');
    expect(lessons.every((ref) => !ref.lesson.id.startsWith('math-'))).toBe(true);
  });

  it('KHÔNG còn khung sinh theo môn — không chỗ trống `{subject}` nào sót lại', () => {
    expect(JSON.stringify(COURSE_DETAIL)).not.toContain('{subject}');
  });

  it('có CẢ mục đã học lẫn chưa học — thiếu một bên là nhánh đó không ai thấy', () => {
    expect(lessons.some((ref) => ref.lesson.completed)).toBe(true);
    expect(lessons.some((ref) => !ref.lesson.completed)).toBe(true);
  });

  /**
   * Màn mẫu là chỗ DUY NHẤT xem được bảy icon loại mục cạnh nhau (quyết
   * 2026-12-08). Thiếu một loại thì icon của loại đó không ai nhìn thấy bao
   * giờ, mà cũng chẳng có gì báo — nên khoá lại ở đây.
   */
  it('mục lục mẫu có ĐỦ bảy loại mục', () => {
    const kinds = new Set(lessons.map((ref) => ref.lesson.kind));
    for (const kind of COURSE_LESSON_KINDS) expect([...kinds]).toContain(kind);
  });

  it('chỉ loại CÓ trình phát mới có thời lượng, sáu loại kia không đồng hồ', () => {
    for (const ref of lessons) {
      if (COURSE_LESSON_KIND_META[ref.lesson.kind].hasPlayer)
        expect(ref.lesson.durationSeconds).toBeGreaterThan(0);
      else expect(ref.lesson.durationSeconds).toBe(0);
    }
  });

  it('có ảnh bìa và tên môn để đầu thẻ mục lục không rỗng', () => {
    expect(COURSE_DETAIL.coverUrl).toBeTruthy();
    expect(COURSE_DETAIL.subjectName).toBe('Toán');
  });
});
