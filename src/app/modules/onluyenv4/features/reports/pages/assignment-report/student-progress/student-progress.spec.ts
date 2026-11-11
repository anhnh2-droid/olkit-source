import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { StudentReportRow } from '../../../../../shared/models/assignment-report.types';
import { StudentProgress } from './student-progress';

const row = (
  name: string,
  submitted: number,
  assigned: number,
  score: number | null,
): StudentReportRow => ({
  student: { id: name, classId: '10A1', name, account: name },
  assigned,
  submitted,
  completionPct: assigned ? Math.floor((submitted / assigned) * 100) : null,
  averageScore: score,
});

function create(rows: StudentReportRow[]) {
  const fixture = TestBed.createComponent(StudentProgress);
  fixture.componentRef.setInput('rows', rows);
  fixture.componentRef.setInput('className', '10A1');
  fixture.detectChanges();
  return fixture;
}

describe('StudentProgress', () => {
  const rows = [row('Bình', 8, 10, 7.25), row('An', 3, 10, 5.2), row('Chưa giao', 0, 0, null)];

  it('mặc định sắp Hoàn thành tăng dần, "—" ở cuối; màu theo ngưỡng Figma', () => {
    const f = create(rows);
    const view = f.componentInstance.view();
    expect(view.map((v) => v.row.student.name)).toEqual(['An', 'Bình', 'Chưa giao']);
    expect(view[0].textClass).toBe('text-fg-danger-strong'); // 30 % < 50
    expect(view[1].textClass).toBe('text-fg-success-strong'); // 80 % ≥ 80
    expect(view[2].task).toBe('—');
    expect(view[1].score).toBe('7,3');
  });

  it('bấm lại cùng cột thì đảo chiều; đổi cột thì về tăng dần', () => {
    const f = create(rows);
    const c = f.componentInstance;
    c.sortBy('completion');
    expect(c.sortDir()).toBe('desc');
    expect(c.view()[0].row.student.name).toBe('Bình');
    c.sortBy('score');
    expect(c.sortKey()).toBe('score');
    expect(c.sortDir()).toBe('asc');
    expect(c.ariaSort('score')).toBe('ascending');
  });
});
