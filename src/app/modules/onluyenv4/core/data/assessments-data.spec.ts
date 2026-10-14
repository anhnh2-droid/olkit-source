import { describe, expect, it } from 'vitest';
import { assessmentClasses } from './assessments-data';

const NOW = new Date(2026, 9, 14, 9, 0);

describe('assessmentClasses', () => {
  const classes = assessmentClasses(NOW);
  const tasks = classes.flatMap((c) => c.tasks);

  it('đổi độ lệch giờ ra ngày thật theo mốc truyền vào', () => {
    const first = classes[0].tasks[0];
    expect(first.assignedAt.getTime()).toBe(NOW.getTime() - 100 * 3_600_000);
    expect(first.dueAt.getTime()).toBe(NOW.getTime() - 4 * 3_600_000);
  });

  it('bài không ghi sourceLabel lấy nhãn mặc định của loại; có ghi thì giữ', () => {
    expect(tasks.find((t) => t.id === 'zh-2')?.sourceLabel).toBe('Thư viện câu hỏi');
    expect(tasks.find((t) => t.id === 'm-1')?.sourceLabel).toBe('PDF 2025');
  });

  it('bài không cần chấm tay có graded = null', () => {
    expect(tasks.find((t) => t.id === 'zh-2')?.graded).toBeNull();
    expect(tasks.find((t) => t.id === 'zh-1')?.graded).toBe(1);
  });

  it('mẫu phủ đủ mọi loại nguồn, bài quá hạn, bài cần chấm và một lớp rỗng', () => {
    const sources = new Set(tasks.map((t) => t.source));
    expect([...sources].sort()).toEqual(
      ['bank', 'camera', 'docx', 'library', 'pdf', 'shared-file'].sort(),
    );
    expect(tasks.some((t) => t.dueAt < NOW)).toBe(true);
    expect(tasks.some((t) => t.graded !== null)).toBe(true);
    expect(classes.some((c) => c.tasks.length === 0)).toBe(true);
  });
});
