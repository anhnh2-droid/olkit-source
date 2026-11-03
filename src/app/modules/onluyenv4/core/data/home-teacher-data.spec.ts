import { describe, expect, it } from 'vitest';
import { ASSIGNMENTS, BANNER_SLIDES, RESOURCE_CATEGORIES } from './home-teacher-data';

/**
 * Spec bộ đọc dữ liệu mẫu trang chủ giáo viên.
 *
 * Khóa hai thứ: số lượng mẫu đúng như spec (9 loại học liệu, 2 slide,
 * 4 bài tập), và hạn bài tập đổi từ độ lệch ngày ra đúng trạng thái —
 * bài có độ lệch âm phải là `overdue`, bài còn hạn phải là `open`,
 * và ngày hạn phải nằm đúng phía của hôm nay.
 */
describe('home-teacher-data', () => {
  it('đối chứng dương: đủ 2 slide, 9 loại học liệu, 4 bài tập', () => {
    expect(BANNER_SLIDES.length).toBe(2);
    expect(RESOURCE_CATEGORIES.length).toBe(9);
    expect(ASSIGNMENTS.length).toBe(4);
  });

  it('9 loại học liệu có tiêu đề khác nhau và đơn vị theo từng loại', () => {
    expect(new Set(RESOURCE_CATEGORIES.map((item) => item.title)).size).toBe(9);
    expect(RESOURCE_CATEGORIES.find((item) => item.id === 'video')?.unit).toBe('video');
    expect(RESOURCE_CATEGORIES.find((item) => item.id === 'exam')?.unit).toBe('đề thi');
  });

  it('bài quá hạn là overdue và hạn nằm trong quá khứ, bài còn hạn là open', () => {
    const now = Math.floor(Date.now() / 1000);
    const overdue = ASSIGNMENTS.find((item) => item.id === 'a4');
    const open = ASSIGNMENTS.find((item) => item.id === 'a1');
    expect(overdue?.status).toBe('overdue');
    expect(overdue ? overdue.dueDate < now : false).toBe(true);
    expect(open?.status).toBe('open');
    expect(open ? open.dueDate > now : false).toBe(true);
  });

  it('tỉ lệ đã nộp nằm trong 0–100 cho mọi bài', () => {
    for (const item of ASSIGNMENTS) {
      expect(item.submittedPercent).toBeGreaterThanOrEqual(0);
      expect(item.submittedPercent).toBeLessThanOrEqual(100);
    }
  });
});
