import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { ReportAssignment } from '../../shared/models/assignment-report.types';
import { DeadlineExtensionStore } from './deadline-extension.store';

describe('DeadlineExtensionStore', () => {
  it('lưu rồi áp hạn mới; lưu lần nữa thì ghi đè', () => {
    const store = TestBed.inject(DeadlineExtensionStore);
    const a = {
      id: 'a',
      dueAt: '2026-10-10T00:00:00.000Z',
      retakeAllowed: false,
    } as ReportAssignment;
    expect(store.apply([a])[0]).toBe(a);
    const ext = {
      assignmentId: 'a',
      dueAt: '2026-10-20T00:00:00.000Z',
      resultVisibility: 'after-submit' as const,
      retakeAllowed: true,
    };
    store.save(ext);
    store.save({ ...ext, dueAt: '2026-10-25T00:00:00.000Z' });
    expect(store.apply([a])[0].dueAt).toBe('2026-10-25T00:00:00.000Z');
  });
});
