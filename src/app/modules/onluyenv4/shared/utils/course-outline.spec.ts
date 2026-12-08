import { describe, expect, it } from 'vitest';
import type { CourseDetail } from '../models/course-detail.types';
import {
  activeLesson,
  coursePercent,
  flattenLessons,
  formatPlayerTime,
  siblingLesson,
} from './course-outline';

/** Khoá hai chương, bốn mục — đủ để bắt lỗi nhảy chương khi duỗi cây. */
function course(): CourseDetail {
  return {
    id: 'math',
    subjectId: 'TOANTHPT',
    subjectName: 'Toán',
    title: 'Toán - Lớp 12 - KNTT',
    coverUrl: null,
    bookSeriesId: 'kntt',
    bookSeries: [{ id: 'kntt', name: 'Kết nối tri thức với cuộc sống', shortName: 'KNTT' }],
    chapters: [
      {
        id: 'c1',
        order: 1,
        title: 'Chương 1',
        units: [
          {
            id: 'c1-u1',
            title: 'Bài 1',
            lessons: [
              { id: 'l1', title: 'Mục 1', kind: 'video', durationSeconds: 600, completed: true },
              { id: 'l2', title: 'Mục 2', kind: 'video', durationSeconds: 600, completed: true },
            ],
          },
          {
            id: 'c1-u2',
            title: 'Bài 2',
            lessons: [
              { id: 'l3', title: 'Mục 3', kind: 'practice', durationSeconds: 0, completed: false },
            ],
          },
        ],
      },
      {
        id: 'c2',
        order: 2,
        title: 'Chương 2',
        units: [
          {
            id: 'c2-u1',
            title: 'Bài 3',
            lessons: [
              { id: 'l4', title: 'Mục 4', kind: 'video', durationSeconds: 600, completed: false },
            ],
          },
        ],
      },
    ],
  };
}

describe('flattenLessons', () => {
  it('đối chứng dương: duỗi đúng thứ tự đọc, qua cả ranh giới bài và chương', () => {
    expect(flattenLessons(course()).map((ref) => ref.lesson.id)).toEqual(['l1', 'l2', 'l3', 'l4']);
  });

  it('mỗi mục mang theo bài và chương chứa nó — nơi gọi không phải dò ngược', () => {
    const last = flattenLessons(course())[3];
    expect(last.unit.title).toBe('Bài 3');
    expect(last.chapter.title).toBe('Chương 2');
    expect(last.index).toBe(3);
  });

  it('khoá không tồn tại (đường dẫn lạ) trả danh sách rỗng, không ném lỗi', () => {
    expect(flattenLessons(null)).toEqual([]);
  });
});

describe('activeLesson', () => {
  it('đối chứng dương: tìm đúng mục theo mã', () => {
    expect(activeLesson(flattenLessons(course()), 'l3')?.lesson.title).toBe('Mục 3');
  });

  it('mã rỗng hoặc lạ → mục ĐẦU TIÊN, màn luôn có thứ để phát', () => {
    const lessons = flattenLessons(course());
    expect(activeLesson(lessons, '')?.lesson.id).toBe('l1');
    expect(activeLesson(lessons, 'khong-co-that')?.lesson.id).toBe('l1');
  });

  it('khoá rỗng trả null — không có mục đầu tiên để rơi về', () => {
    expect(activeLesson([], 'l1')).toBeNull();
  });
});

describe('siblingLesson', () => {
  it('đối chứng dương: bài sau và bài trước đi qua được ranh giới chương', () => {
    const lessons = flattenLessons(course());
    expect(siblingLesson(lessons, 'l3', 1)?.lesson.id).toBe('l4');
    expect(siblingLesson(lessons, 'l4', -1)?.lesson.id).toBe('l3');
  });

  it('hai đầu danh sách trả null để nút tự tắt', () => {
    const lessons = flattenLessons(course());
    expect(siblingLesson(lessons, 'l1', -1)).toBeNull();
    expect(siblingLesson(lessons, 'l4', 1)).toBeNull();
  });
});

describe('coursePercent', () => {
  it('đối chứng dương: 2/4 mục đã học → 50%', () => {
    expect(coursePercent(flattenLessons(course()))).toBe(50);
  });

  it('làm tròn XUỐNG — 1/3 ra 33%, không làm tròn lên thành 34%', () => {
    const detail = course();
    detail.chapters[1].units[0].lessons = [];
    detail.chapters[0].units[0].lessons[1].completed = false;
    expect(coursePercent(flattenLessons(detail))).toBe(33);
  });

  it('khoá rỗng ra 0, không phải NaN', () => {
    expect(coursePercent([])).toBe(0);
  });
});

describe('formatPlayerTime', () => {
  it('đối chứng dương: dưới một giờ ra m:ss, phút KHÔNG đệm số 0', () => {
    expect(formatPlayerTime(1003)).toBe('16:43');
    expect(formatPlayerTime(365)).toBe('6:05');
    expect(formatPlayerTime(0)).toBe('0:00');
  });

  it('quá một giờ thì thêm giờ và ĐỆM phút — "1:02:03", không phải "1:2:03"', () => {
    expect(formatPlayerTime(3723)).toBe('1:02:03');
  });

  it('giây âm hoặc không phải số về 0:00 thay vì in rác lên trình phát', () => {
    expect(formatPlayerTime(-5)).toBe('0:00');
    expect(formatPlayerTime(Number.NaN)).toBe('0:00');
  });
});
