import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AssessmentStore } from './assessment.store';

describe('AssessmentStore', () => {
  const store = () => TestBed.inject(AssessmentStore);

  it('find trả bài kèm lớp; id lạ → null', () => {
    const ref = store().find('cp-1');
    expect(ref?.klass.name).toBe('12-CP');
    expect(ref?.task.title).toContain('Tính đơn điệu');
    expect(store().find('khong-co')).toBeNull();
  });

  it('reschedule đổi lịch đúng bài, bài khác giữ nguyên', () => {
    const s = store();
    const before = s.find('cp-2')!.task;
    const dueAt = new Date(2030, 0, 1, 7, 0);
    expect(
      s.reschedule('cp-1', {
        assignedAt: new Date(2029, 11, 1),
        dueAt,
        audience: 'not-submitted',
        showResult: 'never',
        retake: true,
      }),
    ).toBe(true);
    const after = s.find('cp-1')!.task;
    expect(after.dueAt).toEqual(dueAt);
    expect([after.audience, after.showResult, after.retake]).toEqual([
      'not-submitted',
      'never',
      true,
    ]);
    expect(s.find('cp-2')!.task).toEqual(before);
  });

  it('reschedule bài không tồn tại → false', () => {
    expect(
      store().reschedule('khong-co', {
        assignedAt: new Date(),
        dueAt: new Date(),
        audience: 'all',
        showResult: 'after-submit',
        retake: false,
      }),
    ).toBe(false);
  });
});
