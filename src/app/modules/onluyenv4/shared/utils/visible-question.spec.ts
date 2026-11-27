import { describe, expect, it } from 'vitest';

import { pickVisibleQuestion, type QuestionRect } from './visible-question';

function rect(id: string, top: number, bottom: number): QuestionRect {
  return { id, top, bottom };
}

describe('pickVisibleQuestion', () => {
  // Band đọc: 130..360 (viewport 900px, rootMargin '-130px 0px -60% 0px').
  const bandTop = 130;
  const bandBottom = 360;

  it('lấy câu đầu tiên đang giao band', () => {
    const items = [rect('q1', -200, 100), rect('q2', 140, 420), rect('q3', 430, 700)];
    expect(pickVisibleQuestion(items, bandTop, bandBottom)).toBe('q2');
  });

  it('nhiều câu giao band thì lấy câu trên cùng', () => {
    const items = [rect('q1', 150, 300), rect('q2', 310, 500)];
    expect(pickVisibleQuestion(items, bandTop, bandBottom)).toBe('q1');
  });

  it('cuối trang: câu cuối dừng ở top=409 (ngoài band) nhưng vẫn là câu đang xem', () => {
    // Câu 23 vẫn giao band nên band sẽ nhận nhầm nó; cờ isAtBottom sửa đúng thành câu cuối.
    const items = [rect('q22', -300, 90), rect('q23', 100, 400), rect('q24', 409, 700)];
    expect(pickVisibleQuestion(items, bandTop, bandBottom)).toBe('q23');
    expect(pickVisibleQuestion(items, bandTop, bandBottom, true)).toBe('q24');
  });

  it('không câu nào giao band thì lấy câu đầu tiên dưới band', () => {
    const items = [rect('q1', -400, -100), rect('q2', 400, 700)];
    expect(pickVisibleQuestion(items, bandTop, bandBottom)).toBe('q2');
  });

  it('mọi câu đã cuộn qua band thì trả về null', () => {
    const items = [rect('q1', -400, -100), rect('q2', -90, 100)];
    expect(pickVisibleQuestion(items, bandTop, bandBottom)).toBeNull();
  });

  it('danh sách rỗng thì trả về null (kể cả khi ở đáy trang)', () => {
    expect(pickVisibleQuestion([], bandTop, bandBottom)).toBeNull();
    expect(pickVisibleQuestion([], bandTop, bandBottom, true)).toBeNull();
  });
});
