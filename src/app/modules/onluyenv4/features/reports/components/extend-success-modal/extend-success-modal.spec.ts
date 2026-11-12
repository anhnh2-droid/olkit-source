import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../../core/services/notify.service';
import { ExtendSuccessModal } from './extend-success-modal';

const NOTICE = {
  className: '10A1',
  subjectName: 'Toán',
  title: 'Luyện tập 1',
  dueAt: new Date(2026, 10, 27, 22, 57).toISOString(),
  link: 'https://app.onluyen.vn/school/test/a1',
};

function mount() {
  const fixture = TestBed.createComponent(ExtendSuccessModal);
  fixture.componentRef.setInput('notice', NOTICE);
  fixture.componentRef.setInput('isOpen', true);
  fixture.detectChanges();
  return { fixture, cmp: fixture.componentInstance, el: document.body };
}

describe('ExtendSuccessModal', () => {
  it('hiện tiêu đề, câu mở đầu có lớp - MÔN và thời hạn dạng Figma', () => {
    const { el } = mount();
    expect(el.textContent).toContain('Gia hạn thành công');
    expect(el.textContent).toContain('lớp (10A1 - TOÁN) chú ý');
    expect(el.textContent).toContain('22:57:00 27/11/2026');
  }, 20_000);

  it('Sao chép tin nhắn: ghi đủ tin nhắn vào bộ nhớ tạm và báo thành công', async () => {
    const { cmp } = mount();
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: write },
      configurable: true,
    });
    const success = vi.spyOn(TestBed.inject(NotifyService), 'success');
    await cmp.copy();
    expect(write.mock.calls[0][0]).toContain('Link: https://app.onluyen.vn/school/test/a1');
    expect(success).toHaveBeenCalled();
  }, 20_000);

  it('đối chứng âm: không chép được thì báo lỗi, không báo thành công', async () => {
    const { cmp } = mount();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    });
    const notify = TestBed.inject(NotifyService);
    const success = vi.spyOn(notify, 'success');
    const error = vi.spyOn(notify, 'error');
    await cmp.copy();
    expect(error).toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  }, 20_000);
});
