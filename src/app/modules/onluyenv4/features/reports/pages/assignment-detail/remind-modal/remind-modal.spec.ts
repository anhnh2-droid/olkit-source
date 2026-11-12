import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RemindModal } from './remind-modal';

const NOTICE = {
  className: '10A1',
  subjectName: 'Toán',
  title: 'Luyện tập 5',
  assignedAt: new Date(2026, 10, 1, 16, 55).toISOString(),
  dueAt: new Date(2026, 10, 4, 22, 57).toISOString(),
  duration: 'Không giới hạn · 20 câu',
  link: 'https://app.onluyen.vn/school/test/a1',
  students: ['Mark Lee', 'Bùi Minh Nghĩa'],
};

describe('RemindModal', () => {
  it('hiện tin nhắn đủ mục và danh sách em chưa làm; sao chép đủ tin nhắn', async () => {
    const f = TestBed.createComponent(RemindModal);
    f.componentRef.setInput('notice', NOTICE);
    f.componentRef.setInput('isOpen', true);
    f.detectChanges();
    const text = document.body.textContent ?? '';
    expect(text).toContain('Nhắc nhở làm bài');
    expect(text).toContain('Học sinh chưa hoàn thành (2):');
    expect(text).toContain('22:57 04/11/2026');
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: write },
      configurable: true,
    });
    await f.componentInstance.copy();
    expect(write.mock.calls[0][0]).toContain('2. Bùi Minh Nghĩa');
  }, 20_000);
});
