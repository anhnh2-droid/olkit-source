import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AssessmentStore } from '../../../../../core/services/assessment.store';
import { NotifyService } from '../../../../../core/services/notify.service';
import { ShareModal } from './share-modal';

describe('ShareModal', () => {
  afterEach(() => vi.restoreAllMocks());

  function render() {
    const notify = { success: vi.fn(), error: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: NotifyService, useValue: notify }] });
    const fixture = TestBed.createComponent(ShareModal);
    fixture.componentRef.setInput('target', TestBed.inject(AssessmentStore).find('m-1'));
    fixture.detectChanges();
    return { fixture, notify };
  }

  it('tin nhắn có lớp + MÔN viết hoa, tên bài và link theo id bài', () => {
    const m = render().fixture.componentInstance.message()!;
    expect(m.intro).toContain('(12-T - TOÁN)');
    expect(m.name).toBe('PDF Tự luận');
    expect(m.link).toBe('https://app.onluyen.vn/school/test/m-1');
  });

  it('Copy chép đủ tin vào clipboard rồi báo thành công', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const { fixture, notify } = render();
    await fixture.componentInstance.copy();
    expect(writeText.mock.calls[0][0]).toContain('Link: https://app.onluyen.vn/school/test/m-1');
    expect(notify.success).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });

  it('clipboard lỗi → báo lỗi, không báo thành công', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error()) },
    });
    const { fixture, notify } = render();
    await fixture.componentInstance.copy();
    expect(notify.error).toHaveBeenCalledOnce();
    expect(notify.success).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
