import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import type {
  AssignmentReportRow,
  AssignmentTab,
} from '../../../../../shared/models/assignment-report.types';
import { AssignmentList } from './assignment-list';

const NOW = new Date('2026-11-10T09:00:00');

function row(id: string, grading: 'auto' | 'manual', minutes: number | null): AssignmentReportRow {
  return {
    assignment: {
      id,
      classId: '10A1',
      subjectId: 'math',
      title: `Bài ${id}`,
      source: 'pdf',
      mode: { kind: minutes ? 'test' : 'practice', minutes },
      grading,
      maxScore: 10,
      assignedAt: '2026-11-01T07:00:00',
      dueAt: '2026-11-11T23:59:00',
      studentIds: [],
      questionCount: null,
      retakeAllowed: false,
      bilingual: false,
    },
    assigned: 40,
    submitted: 34,
    notSubmitted: 6,
    graded: 12,
    pendingGrade: 22,
    averageScore: 6.84,
    deadline: 'open',
    remainingMs: 39 * 3_600_000,
  };
}

function create(rows: AssignmentReportRow[]) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const f = TestBed.createComponent(AssignmentList);
  f.componentRef.setInput('rows', rows);
  f.componentRef.setInput('className', '10A1');
  f.componentRef.setInput('tabs', [
    { id: 'all', label: 'Tất cả' },
    { id: 'grading', label: 'Cần chấm' },
  ]);
  f.componentRef.setInput('tab', 'all' as AssignmentTab);
  f.componentRef.setInput('counts', { all: 10, open: 2, expired: 8, grading: 2 });
  f.componentRef.setInput('now', NOW);
  f.detectChanges();
  return f;
}

describe('AssignmentList', () => {
  it('nhãn tab có số đếm; dòng nộp/chấm theo cách chấm', () => {
    const f = create([row('1', 'manual', null), row('2', 'auto', 45)]);
    const c = f.componentInstance;
    expect(c.tabOptions().map((o) => o.label)).toEqual(['Tất cả (10)', 'Cần chấm (2)']);
    const text = (f.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Đã chấm 12/34');
    expect(text).toContain('Hệ thống chấm tự động');
    expect(text).toContain('6 chưa làm');
    expect(c.view()[1].mode).toBe('Kiểm tra · 45 phút');
    expect(c.view()[0].score).toBe('6,8');
  });

  it('chọn tab khác thì phát tabChange; chọn lại tab đang chọn thì không', () => {
    const f = create([row('1', 'auto', null)]);
    const got: AssignmentTab[] = [];
    f.componentInstance.tabChange.subscribe((t) => got.push(t));
    f.componentInstance.onTab('all');
    f.componentInstance.onTab('grading');
    expect(got).toEqual(['grading']);
  });

  it('không có bài thì hiện trạng thái rỗng', () => {
    const f = create([]);
    expect((f.nativeElement as HTMLElement).textContent).toContain('Không có bài tập');
  });

  it('8 bài mỗi trang; chân bảng ghi phạm vi; danh sách mới thì về trang 1', () => {
    const rows = Array.from({ length: 10 }, (_, i) => row(String(i + 1), 'auto', null));
    const f = create(rows);
    const c = f.componentInstance;
    expect(c.view()).toHaveLength(8);
    expect(c.info()).toBe('Hiển thị 1–8 trên 10 bài tập');
    c.page.set(2);
    expect(c.view().map((v) => v.row.assignment.id)).toEqual(['9', '10']);
    expect(c.info()).toBe('Hiển thị 9–10 trên 10 bài tập');
    f.componentRef.setInput('rows', rows.slice(0, 9));
    f.detectChanges();
    expect(c.page()).toBe(1);
    expect((f.nativeElement as HTMLElement).querySelector('ol-pagination')).not.toBeNull();
  }, 20_000);
});
