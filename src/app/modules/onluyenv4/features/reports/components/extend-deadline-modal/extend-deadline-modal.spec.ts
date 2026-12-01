import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DeadlineExtensionStore } from '../../../../core/services/deadline-extension.store';
import type { ReportAssignment } from '../../../../shared/models/assignment-report.types';
import { ExtendDeadlineModal } from './extend-deadline-modal';

const a = {
  id: 'a1',
  title: 'Luyện tập 1',
  assignedAt: new Date(2026, 9, 1, 7, 0).toISOString(),
  dueAt: new Date(2026, 9, 10, 23, 59).toISOString(),
  retakeAllowed: false,
} as ReportAssignment;

function mount() {
  const fixture = TestBed.createComponent(ExtendDeadlineModal);
  fixture.componentRef.setInput('assignment', a);
  fixture.componentRef.setInput('now', new Date(2026, 9, 5, 12, 0));
  fixture.componentRef.setInput('isOpen', true);
  fixture.detectChanges();
  return { fixture, cmp: fixture.componentInstance };
}

describe('ExtendDeadlineModal', () => {
  it('mở ra nạp hạn hiện tại; chưa đổi gì thì nút Gia hạn khoá', () => {
    const { cmp } = mount();
    expect(cmp.dueTime()).toBe('23:59');
    expect(cmp.dirty()).toBe(false);
    expect(cmp.canSave()).toBe(false);
  }, 20_000);

  it('dời hạn muộn hơn: lưu vào store, đóng popup', () => {
    const { cmp } = mount();
    cmp.dueDate.set(new Date(2026, 9, 14));
    cmp.dueTime.set('00:00');
    expect(cmp.canSave()).toBe(true);
    cmp.save();
    const saved = TestBed.inject(DeadlineExtensionStore).extensions()['a1'];
    expect(new Date(saved.dueAt).getDate()).toBe(14);
    expect(cmp.isOpen()).toBe(false);
    // Figma 217:3308: lưu xong mở popup "Gia hạn thành công" kèm tin nhắn soạn sẵn
    expect(cmp.successOpen()).toBe(true);
    expect(cmp.notice()).toMatchObject({
      title: 'Luyện tập 1',
      dueAt: saved.dueAt,
      link: 'https://app.onluyen.vn/school/test/a1',
    });
  }, 20_000);

  it('đối chứng âm: hạn sớm hơn hiện tại thì báo lỗi và không lưu', () => {
    const { cmp, fixture } = mount();
    cmp.dueDate.set(new Date(2026, 9, 8));
    fixture.detectChanges();
    expect(cmp.error()).toContain('không được sớm hơn');
    cmp.save();
    expect(TestBed.inject(DeadlineExtensionStore).extensions()['a1']).toBeUndefined();
    expect(cmp.successOpen()).toBe(false);
  }, 20_000);

  it('chỉ bật Cho phép làm lại cũng lưu được', () => {
    const { cmp } = mount();
    cmp.retake.set(true);
    expect(cmp.canSave()).toBe(true);
  }, 20_000);
});
