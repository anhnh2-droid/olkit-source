import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { AssessmentStore } from '../../../../core/services/assessment.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { ExtendModal } from './extend-modal';

function render(taskId = 'cp-1') {
  const notify = { success: vi.fn(), error: vi.fn() };
  TestBed.configureTestingModule({ providers: [{ provide: NotifyService, useValue: notify }] });
  const store = TestBed.inject(AssessmentStore);
  const fixture = TestBed.createComponent(ExtendModal);
  fixture.componentRef.setInput('target', store.find(taskId));
  fixture.componentInstance.isOpen.set(true);
  fixture.detectChanges();
  return { fixture, modal: fixture.componentInstance, store, notify };
}

describe('ExtendModal', () => {
  it('tiêu đề "<lớp> - <MÔN>", nạp sẵn lịch đang có của bài', () => {
    const { modal, store } = render();
    const task = store.find('cp-1')!.task;
    expect(modal.title()).toBe('12-CP - TOÁN');
    expect(modal.endDay()).toEqual(task.dueAt);
    expect(modal.retake()).toBe(task.retake);
  });

  it('chưa đổi gì → "Giao bài" khoá', () => {
    expect(render().modal.canSave()).toBe(false);
  });

  it('ngày kết thúc trước ngày bắt đầu → báo lỗi, không lưu được', () => {
    const { modal } = render();
    modal.endDay.set(new Date(2000, 0, 1));
    expect(modal.endError()).toContain('sau ngày bắt đầu');
    expect(modal.canSave()).toBe(false);
  });

  it('đổi giờ kết thúc rồi Giao bài → ghi vào store, đóng popup, báo thành công', () => {
    const { modal, store, notify } = render();
    const due = store.find('cp-1')!.task.dueAt;
    const later = new Date(due.getTime() + 2 * 86_400_000);
    modal.endDay.set(later);
    expect(modal.canSave()).toBe(true);
    modal.save();
    expect(store.find('cp-1')!.task.dueAt.getDate()).toBe(later.getDate());
    expect(modal.isOpen()).toBe(false);
    expect(notify.success).toHaveBeenCalledOnce();
  });
});
