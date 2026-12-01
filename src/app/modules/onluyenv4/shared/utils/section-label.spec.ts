import { describe, expect, it } from 'vitest';
import { sectionDisplay } from './section-label';

describe('sectionDisplay', () => {
  it('phần trắc nghiệm: "Phần 1: Câu hỏi Trắc nghiệm" + gợi ý chọn 1 đáp án', () => {
    expect(sectionDisplay('Phần 1', false)).toEqual({
      label: 'Phần 1: Câu hỏi Trắc nghiệm',
      hint: 'Hãy chọn một đáp án đúng nhất cho mỗi câu hỏi.',
    });
  });

  it('phần Đúng/Sai: "Phần 2: Câu hỏi Đúng / Sai" + gợi ý chọn từng ý', () => {
    expect(sectionDisplay('Phần 2', true)).toEqual({
      label: 'Phần 2: Câu hỏi Đúng / Sai',
      hint: 'Trong mỗi ý a, b, c, d ở mỗi câu, hãy chọn Đúng hoặc Sai.',
    });
  });
});
