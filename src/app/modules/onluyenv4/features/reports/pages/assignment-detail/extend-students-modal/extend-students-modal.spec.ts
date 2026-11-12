import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DeadlineExtensionStore } from '../../../../../core/services/deadline-extension.store';
import type {
  AssignmentDetailRow,
  ReportAssignment,
} from '../../../../../shared/models/assignment-report.types';
import { ExtendStudentsModal } from './extend-students-modal';

const A = {
  id: 'a1',
  title: 'Tính đơn điệu',
  assignedAt: new Date(2026, 8, 16, 16, 55).toISOString(),
  dueAt: new Date(2026, 9, 1, 23, 59).toISOString(),
} as ReportAssignment;
const rows = ['Mark Lee', 'Bùi Minh Nghĩa'].map(
  (name, i) =>
    ({
      student: { id: `s${i}`, name, account: '', classId: '10A1' },
      status: 'not-submitted',
    }) as AssignmentDetailRow,
);

function mount() {
  const f = TestBed.createComponent(ExtendStudentsModal);
  f.componentRef.setInput('assignment', A);
  f.componentRef.setInput('students', rows);
  f.componentRef.setInput('now', new Date(2026, 9, 5, 12, 0));
  f.componentRef.setInput('isOpen', true);
  f.detectChanges();
  return f.componentInstance;
}

describe('ExtendStudentsModal', () => {
  it('mở ra chọn sẵn tất cả, ngày giao giữ nguyên, avatar viết tắt', () => {
    const c = mount();
    expect(c.allChecked()).toBe(true);
    expect(c.assignedDate()).toBe('16/09/2026');
    expect(c.assignedTime()).toBe('16:55');
    expect(c.view()[0].initials).toBe('ML');
    expect(c.error()).toBeNull();
  }, 20_000);

  it('đối chứng âm: bỏ chọn hết thì báo lỗi, không lưu', () => {
    const c = mount();
    c.toggleAll(false);
    expect(c.error()).toBe('Chọn ít nhất một học sinh.');
    c.confirm();
    expect(TestBed.inject(DeadlineExtensionStore).studentExtensions()).toEqual([]);
  }, 20_000);

  it('xác nhận: lưu đúng các em đã chọn với hạn mới, đóng popup', () => {
    const c = mount();
    c.toggle('s1', false);
    c.confirm();
    const [saved] = TestBed.inject(DeadlineExtensionStore).studentExtensions();
    expect(saved.studentIds).toEqual(['s0']);
    expect(new Date(saved.dueAt).getDate()).toBe(6);
    expect(c.isOpen()).toBe(false);
    // Figma 259:1013: mở popup "Gia hạn thành công" kiểu gia hạn riêng với đúng các em đã chọn
    expect(c.successOpen()).toBe(true);
    expect(c.notice()?.students).toEqual(['Mark Lee']);
  }, 20_000);
});
